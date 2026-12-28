import "reflect-metadata";

import { UserTypeEnum } from "@modules/accounts/enums/UserTypeEnum";
import { WhistleblowingCategoryStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingCategoryStatusEnum";

import { CreateReportUseCase } from "./CreateReportUseCase";

describe("CreateReportUseCase", () => {
    const categoryId = "11111111-1111-4111-8111-111111111111";
    const userId = "22222222-2222-4222-8222-222222222222";
    const companyId = "33333333-3333-4333-8333-333333333333";

    function makeUseCase({
        company = companyId,
        categoryStatus = WhistleblowingCategoryStatusEnum.ACTIVE,
    } = {}) {
        const usersRepository = {
            findById: jest.fn().mockResolvedValue({
                id: userId,
                type: UserTypeEnum.USER,
                companyId: company,
            }),
        };
        const categoriesRepository = {
            findById: jest.fn().mockResolvedValue({
                id: categoryId,
                name: "Assédio",
                status: categoryStatus,
            }),
        };
        const reportsRepository = {
            create: jest.fn().mockImplementation(async (data) => ({
                id: "44444444-4444-4444-8444-444444444444",
                ...data,
                status: "OPEN",
                created_at: new Date(),
                resolved_at: null,
            })),
        };

        const useCase = new CreateReportUseCase(
            usersRepository as any,
            categoriesRepository as any,
            reportsRepository as any
        );

        return { useCase, reportsRepository };
    }

    it("creates an open report for a USER with company", async () => {
        const { useCase, reportsRepository } = makeUseCase();

        const result = await useCase.execute({
            userId,
            categoryId,
            description: "  Relato  ",
        });

        expect(reportsRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                author_id: userId,
                company_id: companyId,
            })
        );

        expect(result.status).toBe("OPEN");
        expect(result.description).toBe("Relato");
        expect(result.categoryName).toBe("Assédio");
    });

    it("refuses USER without company", async () => {
        const { useCase, reportsRepository } = makeUseCase({ company: null });

        await expect(
            useCase.execute({
                userId,
                categoryId,
                description: "Relato",
            })
        ).rejects.toMatchObject({ message: "CHANNEL_REQUIRES_COMPANY" });

        expect(reportsRepository.create).not.toHaveBeenCalled();
    });

    it("refuses empty description", async () => {
        const { useCase } = makeUseCase();

        await expect(
            useCase.execute({
                userId,
                categoryId,
                description: "   ",
            })
        ).rejects.toMatchObject({ message: "DESCRIPTION_REQUIRED" });
    });

    it("refuses inactive category", async () => {
        const { useCase } = makeUseCase({
            categoryStatus: WhistleblowingCategoryStatusEnum.INACTIVE,
        });

        await expect(
            useCase.execute({
                userId,
                categoryId,
                description: "Relato",
            })
        ).rejects.toMatchObject({ message: "CATEGORY_NOT_AVAILABLE" });
    });
});
