import "reflect-metadata";

import { WhistleblowingReportStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingReportStatusEnum";

import { ResolveReportUseCase } from "./ResolveReportUseCase";

describe("ResolveReportUseCase", () => {
    const reportId = "11111111-1111-4111-8111-111111111111";
    const userId = "22222222-2222-4222-8222-222222222222";

    it("marks the author's open report as resolved", async () => {
        const report = {
            id: reportId,
            author_id: userId,
            category_id: "33333333-3333-4333-8333-333333333333",
            description: "Relato",
            status: WhistleblowingReportStatusEnum.OPEN,
            created_at: new Date(),
            resolved_at: null,
            category: { name: "Assédio" },
        };

        const reportsRepository = {
            findById: jest.fn().mockResolvedValue(report),
            resolve: jest.fn().mockImplementation(async (current) => ({
                ...current,
                status: WhistleblowingReportStatusEnum.RESOLVED,
                resolved_at: new Date(),
            })),
        };

        const useCase = new ResolveReportUseCase(reportsRepository as any);
        const result = await useCase.execute(userId, reportId);

        expect(result.status).toBe("RESOLVED");
        expect(result.resolvedAt).toBeInstanceOf(Date);
    });

    it("answers 404 and does not resolve when the report belongs to another USER", async () => {
        const reportsRepository = {
            findById: jest.fn().mockResolvedValue({
                id: reportId,
                author_id: userId,
                status: WhistleblowingReportStatusEnum.OPEN,
            }),
            resolve: jest.fn(),
        };

        const useCase = new ResolveReportUseCase(reportsRepository as any);

        await expect(
            useCase.execute("99999999-9999-4999-8999-999999999999", reportId)
        ).rejects.toMatchObject({
            message: "Report not found",
            statusCode: 404,
        });
        expect(reportsRepository.resolve).not.toHaveBeenCalled();
    });

    it("refuses resolving an already resolved report", async () => {
        const reportsRepository = {
            findById: jest.fn().mockResolvedValue({
                id: reportId,
                author_id: userId,
                status: WhistleblowingReportStatusEnum.RESOLVED,
            }),
            resolve: jest.fn(),
        };

        const useCase = new ResolveReportUseCase(reportsRepository as any);

        await expect(useCase.execute(userId, reportId)).rejects.toMatchObject({
            message: "REPORT_ALREADY_RESOLVED",
        });
        expect(reportsRepository.resolve).not.toHaveBeenCalled();
    });
});
