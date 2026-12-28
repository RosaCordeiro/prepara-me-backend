import { Request, Response } from "express";
import { container } from "tsyringe";

import { GetMyReportUseCase } from "./GetMyReportUseCase";

class GetMyReportController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;

        const getMyReportUseCase = container.resolve(GetMyReportUseCase);

        const report = await getMyReportUseCase.execute(request.user.id, id);

        return response.status(200).json(report);
    }
}

export { GetMyReportController };
