import "reflect-metadata";

import { GetMyReportUseCase } from "./GetMyReportUseCase";

describe("GetMyReportUseCase", () => {
    const reportId = "11111111-1111-4111-8111-111111111111";

    it("returns 404 when the report belongs to another USER", async () => {
        const reportsRepository = {
            findById: jest.fn().mockResolvedValue({
                id: reportId,
                author_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                description: "segredo",
            }),
        };

        const useCase = new GetMyReportUseCase(reportsRepository as any);

        await expect(
            useCase.execute("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", reportId)
        ).rejects.toMatchObject({
            message: "Report not found",
            statusCode: 404,
        });
    });
});
