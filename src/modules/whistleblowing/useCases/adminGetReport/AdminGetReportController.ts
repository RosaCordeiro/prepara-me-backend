import { Request, Response } from "express";
import { container } from "tsyringe";

import { AdminGetReportUseCase } from "./AdminGetReportUseCase";

class AdminGetReportController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;

        const adminGetReportUseCase = container.resolve(AdminGetReportUseCase);

        const report = await adminGetReportUseCase.execute(id);

        return response.status(200).json(report);
    }
}

export { AdminGetReportController };
