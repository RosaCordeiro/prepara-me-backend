import { Request, Response } from "express";
import { resolveReportCompanyId } from "../../resolveReportCompanyId";
import { ExEmployeeEvaluationUseCase } from "./ExEmployeeEvaluationUseCase";

class ExEmployeeEvaluationController {
    async handle(request: Request, response: Response): Promise<Response> {
        const companyId = await resolveReportCompanyId(request);
        const useCase = new ExEmployeeEvaluationUseCase();

        const results = await useCase.execute(companyId);

        return response.status(200).send(results);
    }
}

export { ExEmployeeEvaluationController };
