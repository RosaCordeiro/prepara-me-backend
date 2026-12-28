import { ICreateUserDTO } from "@modules/accounts/dtos/ICreateUserDTO";
import { UserLaborRiskAlertEnum } from "@modules/accounts/enums/UserLaborRiskAlertEnum";
import { UserRealocatedEnum } from "@modules/accounts/enums/UserRealocatedEnum";
import { UserStatusEnum } from "@modules/accounts/enums/UserStatusEnum";
import { UserTypeEnum } from "@modules/accounts/enums/UserTypeEnum";
import { UserProductsAvailableRepositoryInMemory } from "@modules/accounts/repositories/in-memory/UserProductsAvailableRepositoryInMemory";
import { UsersRepositoryInMemory } from "@modules/accounts/repositories/in-memory/UsersRepositoryInMemory";
import { CompaniesRepositoryInMemory } from "@modules/company/repositories/in-memory/CompaniesRepositoryInMemory";
import { CompanyEmployeesRepositoryInMemory } from "@modules/company/repositories/in-memory/CompanyEmployeesRepositoryInMemory";
import { CompanySubscriptionPlansRepositoryInMemory } from "@modules/company/repositories/in-memory/CompanySubscriptionPlansRepositoryInMemory";
import { SubscriptionPlansRepositoryInMemory } from "@modules/products/repositories/in-memory/SubscriptionPlansRepositoryInMemory";
import { MailProviderInMemory } from "@shared/container/providers/MailProvider/inMemory/MailProviderInMemory";
import { readFileSync } from "fs";
import handlebars from "handlebars";
import { resolve } from "path";
import { CreateUserUseCase } from "../createUser/CreateUserUseCase";
import { UpdateUserLaborRiskAlertUseCase } from "./UpdateUserLaborRiskAlertUseCase";

let usersRepositoryInMemory: UsersRepositoryInMemory;
let createUserUseCase: CreateUserUseCase;
let companySubscriptionPlansRepository: CompanySubscriptionPlansRepositoryInMemory;
let companyEmployeesRepository: CompanyEmployeesRepositoryInMemory;
let subscriptionPlansRepository: SubscriptionPlansRepositoryInMemory;
let userProductsAvailableRepository: UserProductsAvailableRepositoryInMemory;
let mailProviderInMemory: MailProviderInMemory;
let updateUserLaborRiskAlertUseCase: UpdateUserLaborRiskAlertUseCase;

describe("update user labor risk alert", () => {
    beforeEach(() => {
        usersRepositoryInMemory = new UsersRepositoryInMemory();
        companySubscriptionPlansRepository =
            new CompanySubscriptionPlansRepositoryInMemory();
        companyEmployeesRepository = new CompanyEmployeesRepositoryInMemory();
        subscriptionPlansRepository = new SubscriptionPlansRepositoryInMemory();
        userProductsAvailableRepository =
            new UserProductsAvailableRepositoryInMemory();
        mailProviderInMemory = new MailProviderInMemory();
        createUserUseCase = new CreateUserUseCase(
            usersRepositoryInMemory,
            companySubscriptionPlansRepository,
            companyEmployeesRepository,
            subscriptionPlansRepository,
            userProductsAvailableRepository
        );
        updateUserLaborRiskAlertUseCase = new UpdateUserLaborRiskAlertUseCase(
            usersRepositoryInMemory,
            mailProviderInMemory,
            new CompaniesRepositoryInMemory(),
            companyEmployeesRepository
        );
    });

    it("should be able to update a user", async () => {
        const user: ICreateUserDTO = {
            name: "User Test",
            username: "User",
            email: "user@test.com",
            password: "1234",
            documentId: "00000000000",
            status: UserStatusEnum.ACTIVE,
            type: UserTypeEnum.USER,
            realocated: UserRealocatedEnum.NOT_REALOCATED,
            expiresDate: new Date(),
            periodTest: new Date(),
        };

        const result = await createUserUseCase.execute(user);

        await updateUserLaborRiskAlertUseCase.execute({
            user_id: result.id,
            laborRiskAlert: UserLaborRiskAlertEnum.ALERT
        });

        expect(result.laborRiskAlert).toBe(UserLaborRiskAlertEnum.ALERT);
    });

    describe("question", () => {
        const sendMail = jest.fn();
        const findCompany = jest.fn();
        const findEmployees = jest.fn();
        let userId: string;

        beforeEach(async () => {
            sendMail.mockReset();
            findCompany.mockReset().mockResolvedValue({ name: "Empresa X" });
            findEmployees.mockReset().mockResolvedValue([]);
            jest.spyOn(console, "error").mockImplementation(() => undefined);
            updateUserLaborRiskAlertUseCase =
                new UpdateUserLaborRiskAlertUseCase(
                    usersRepositoryInMemory,
                    { sendMail },
                    { findById: findCompany } as any,
                    { find: findEmployees } as any
                );
            const user = await usersRepositoryInMemory.create({
                name: "User Test",
                username: "User",
                email: "user@test.com",
                password: "1234",
                documentId: "00000000000",
                status: UserStatusEnum.ACTIVE,
                type: UserTypeEnum.USER,
                realocated: UserRealocatedEnum.NOT_REALOCATED,
                expiresDate: new Date(),
                periodTest: new Date(),
                laborRiskAlert: UserLaborRiskAlertEnum.NORMAL,
                companyId: "company-1",
            });
            userId = user.id;
        });

        afterEach(() => jest.restoreAllMocks());

        const send = (question?: string) =>
            updateUserLaborRiskAlertUseCase.execute({
                user_id: userId,
                laborRiskAlert: UserLaborRiskAlertEnum.ALERT,
                question,
            });
        const savedAlert = async () =>
            (await usersRepositoryInMemory.findById(userId)).laborRiskAlert;

        it("should send the trimmed question to every recipient", async () => {
            await send("  Minhas férias entraram?  ");

            expect(sendMail).toHaveBeenCalledTimes(2);
            sendMail.mock.calls.forEach(([, , variables]) =>
                expect(variables.question).toBe("Minhas férias entraram?")
            );
        });

        it("should send the company name and the person's contact", async () => {
            findEmployees.mockResolvedValue([{ phone: "11999999999" }]);

            await send();

            expect(findCompany).toHaveBeenCalledWith("company-1");
            expect(findEmployees).toHaveBeenCalledWith({ userId });
            expect(sendMail.mock.calls[0][2]).toMatchObject({
                company: "Empresa X",
                email: "user@test.com",
                phone: "11999999999",
            });
        });

        it("should send even without company or phone", async () => {
            findCompany.mockResolvedValue(undefined);

            await send();

            expect(sendMail).toHaveBeenCalledTimes(2);
            expect(await savedAlert()).toBe(UserLaborRiskAlertEnum.ALERT);
        });

        it("should render the question escaped, and only when there is one", () => {
            const template = handlebars.compile(
                readFileSync(
                    resolve(__dirname, "../../views/emails/helpPendings.hbs"),
                    "utf-8"
                )
            );

            expect(template({ question: "<b>oi</b>" })).toContain(
                "&lt;b&gt;oi&lt;/b&gt;"
            );
            expect(template({ question: "" })).not.toContain("Dúvida:");
        });

        it("should refuse a question over the limit without sending", async () => {
            await expect(send("a".repeat(1001))).rejects.toMatchObject({
                statusCode: 400,
            });
            expect(sendMail).not.toHaveBeenCalled();
        });

        it("should not mark the request when no e-mail was sent", async () => {
            sendMail.mockRejectedValue(new Error("smtp fora"));

            await expect(send("Dúvida")).rejects.toMatchObject({
                statusCode: 503,
            });
            expect(await savedAlert()).toBe(UserLaborRiskAlertEnum.NORMAL);
        });

        it("should mark the request when at least one e-mail was sent", async () => {
            sendMail.mockRejectedValueOnce(new Error("caixa cheia"));

            await send();

            expect(await savedAlert()).toBe(UserLaborRiskAlertEnum.ALERT);
        });
    });
});

