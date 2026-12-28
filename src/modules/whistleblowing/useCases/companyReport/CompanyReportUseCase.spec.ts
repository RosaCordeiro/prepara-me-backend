import "reflect-metadata";

import { CompanyReportUseCase } from "./CompanyReportUseCase";

describe("CompanyReportUseCase", () => {
    it("asks the repository for the logged company with minimum 5", async () => {
        const usersRepository = {
            findById: jest.fn().mockResolvedValue({
                id: "user",
                companyId: "company-a",
            }),
        };
        const reportsRepository = {
            countByCompanyAndCategory: jest.fn().mockResolvedValue([
                {
                    categoryId: "cat",
                    categoryName: "Assédio",
                    total: 5,
                    resolved: 1,
                    open: 4,
                },
            ]),
        };

        const useCase = new CompanyReportUseCase(
            usersRepository as any,
            reportsRepository as any
        );

        const result = await useCase.execute("user");

        expect(reportsRepository.countByCompanyAndCategory).toHaveBeenCalledWith(
            "company-a",
            5
        );
        expect(result.items[0]).not.toHaveProperty("description");
        expect(result.items[0]).not.toHaveProperty("author");
        expect(JSON.stringify(result)).not.toContain("description");
    });
});
