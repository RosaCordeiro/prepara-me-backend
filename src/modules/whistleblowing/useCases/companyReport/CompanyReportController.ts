import { Request, Response } from "express";
import { container } from "tsyringe";

import { CompanyReportUseCase } from "./CompanyReportUseCase";

class CompanyReportController {
    async handle(request: Request, response: Response): Promise<Response> {
        const companyReportUseCase = container.resolve(CompanyReportUseCase);

        const report = await companyReportUseCase.execute(request.user.id);

        return response.status(200).json(report);
    }
}

export { CompanyReportController };
