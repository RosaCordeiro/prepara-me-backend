import { UserRealocatedEnum } from "@modules/accounts/enums/UserRealocatedEnum";
import { UserStatusEnum } from "@modules/accounts/enums/UserStatusEnum";
import { UserTypeEnum } from "@modules/accounts/enums/UserTypeEnum";
import { UsersRepositoryInMemory } from "@modules/accounts/repositories/in-memory/UsersRepositoryInMemory";
import { UserTokensRepositoryInMemory } from "@modules/accounts/repositories/in-memory/UserTokensRepositoryInMemory";
import { hash } from "bcryptjs";

import { DayjsDateProvider } from "@shared/container/providers/DateProvider/implementations/DayjsDateProvider";
import { AppError } from "@shared/errors/AppError";

import { AuthenticateUserUseCase } from "./AuthenticateUserUseCase";

const mockFindByName = jest.fn();

jest.mock(
    "@modules/company/infra/typeorm/repositories/CompanyPageRepository",
    () => ({
        CompanyPageRepository: jest.fn().mockImplementation(() => ({
            findByName: (name: string) => mockFindByName(name),
        })),
    })
);

const EMAIL = "login@test.com";
const PASSWORD = "senha-de-teste";

let usersRepository: UsersRepositoryInMemory;
let authenticateUserUseCase: AuthenticateUserUseCase;

async function createUser(companyNameSignIn?: string) {
    return usersRepository.create({
        name: "User Test",
        username: "User",
        email: EMAIL,
        password: await hash(PASSWORD, 8),
        documentId: "00000000000",
        status: UserStatusEnum.ACTIVE,
        type: UserTypeEnum.USER,
        realocated: UserRealocatedEnum.NOT_REALOCATED,
        expiresDate: new Date(),
        periodTest: new Date(),
        companyNameSignIn,
    });
}

describe("Authenticate User", () => {
    const bucketUrl = process.env.AWS_BUCKET_URL;

    beforeEach(() => {
        process.env.AWS_BUCKET_URL = "https://bucket.test";
        mockFindByName.mockReset();
        usersRepository = new UsersRepositoryInMemory();
        authenticateUserUseCase = new AuthenticateUserUseCase(
            usersRepository,
            new UserTokensRepositoryInMemory(),
            new DayjsDateProvider()
        );
    });

    afterAll(() => {
        if (bucketUrl === undefined) {
            delete process.env.AWS_BUCKET_URL;
        } else {
            process.env.AWS_BUCKET_URL = bucketUrl;
        }
    });

    it("should return the company logo when the company page exists", async () => {
        await createUser("empresa-teste");
        mockFindByName.mockResolvedValue({ logoInternal: "logo.png" });

        const { token, user } = await authenticateUserUseCase.execute({
            login: EMAIL,
            password: PASSWORD,
        });

        expect(token).toBeTruthy();
        expect(mockFindByName).toHaveBeenCalledWith("empresa-teste");
        expect(user.companyNameSignInLogo).toBe(
            "https://bucket.test/company/logo.png"
        );
    });

    it.each([
        ["does not exist", undefined],
        ["has no internal logo", { logoInternal: null }],
    ])("should log in without logo when the page %s", async (_, page) => {
        await createUser("empresa-sem-pagina");
        mockFindByName.mockResolvedValue(page);

        const { token, refresh_token, user } =
            await authenticateUserUseCase.execute({
                login: EMAIL,
                password: PASSWORD,
            });

        expect(token).toBeTruthy();
        expect(refresh_token).toBeTruthy();
        expect(user.companyNameSignInLogo).toBe("");
    });

    it("should not look for a page when the user has no company sign in", async () => {
        await createUser();

        await authenticateUserUseCase.execute({
            login: EMAIL,
            password: PASSWORD,
        });

        expect(mockFindByName).not.toHaveBeenCalled();
    });

    it("should reject a wrong password and an unknown user", async () => {
        await createUser();

        await expect(
            authenticateUserUseCase.execute({ login: EMAIL, password: "errada" })
        ).rejects.toBeInstanceOf(AppError);
        await expect(
            authenticateUserUseCase.execute({
                login: "ninguem@test.com",
                password: PASSWORD,
            })
        ).rejects.toBeInstanceOf(AppError);
    });

    it("should not write anything to the log", async () => {
        const spies = (["log", "info", "warn", "error"] as const).map(
            (method) => jest.spyOn(console, method).mockImplementation()
        );
        await createUser();

        await authenticateUserUseCase.execute({
            login: EMAIL,
            password: PASSWORD,
        });
        await authenticateUserUseCase
            .execute({ login: EMAIL, password: "errada" })
            .catch(() => undefined);

        const calls = spies.map((spy) => spy.mock.calls.length);
        spies.forEach((spy) => spy.mockRestore());

        expect(calls).toEqual([0, 0, 0, 0]);
    });
});
