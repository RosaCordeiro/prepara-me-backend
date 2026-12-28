import "reflect-metadata";

import { ListMyReportsUseCase } from "./ListMyReportsUseCase";

describe("ListMyReportsUseCase", () => {
    const userId = "22222222-2222-4222-8222-222222222222";

    function makeUseCase(companyId: string | null) {
        const usersRepository = {
            findById: jest.fn().mockResolvedValue({ id: userId, companyId }),
        };
        const reportsRepository = {
            findByAuthorPaginated: jest.fn().mockResolvedValue([
                [
                    {
                        id: "report",
                        author_id: userId,
                        category_id: "category",
                        category: { name: "Assédio" },
                        description: "Relato",
                        status: "OPEN",
                        created_at: new Date(),
                        resolved_at: null,
                    },
                ],
                21,
            ]),
        };

        return {
            reportsRepository,
            useCase: new ListMyReportsUseCase(
                usersRepository as any,
                reportsRepository as any
            ),
        };
    }

    it("lists only by the logged user and keeps the pagination", async () => {
        const { useCase, reportsRepository } = makeUseCase("company");

        const result = await useCase.execute({
            userId,
            page: 2,
            limit: 20,
            skip: 20,
        });

        expect(reportsRepository.findByAuthorPaginated).toHaveBeenCalledWith(
            userId,
            20,
            20
        );
        expect(result).toMatchObject({ page: 2, limit: 20, total: 21 });
        expect(result.items).toHaveLength(1);
        expect(result.items[0]).not.toHaveProperty("author");
    });

    it.each([null, "null", ""])(
        "refuses USER without company (%p)",
        async (companyId) => {
            const { useCase, reportsRepository } = makeUseCase(companyId);

            await expect(
                useCase.execute({ userId, page: 1, limit: 20, skip: 0 })
            ).rejects.toMatchObject({ message: "CHANNEL_REQUIRES_COMPANY" });

            expect(
                reportsRepository.findByAuthorPaginated
            ).not.toHaveBeenCalled();
        }
    );
});
