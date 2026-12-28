import { Request, Response } from "express";
import { container } from "tsyringe";

import { ResolveReportUseCase } from "./ResolveReportUseCase";

class ResolveReportController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;

        const resolveReportUseCase = container.resolve(ResolveReportUseCase);

        const report = await resolveReportUseCase.execute(request.user.id, id);

        return response.status(200).json(report);
    }
}

export { ResolveReportController };
