import { Request, Response } from "express";
import { resolveReportCompanyId } from "../../resolveReportCompanyId";
import { RealocationTimelineUseCase } from "./RealocationTimelineUseCase";

class RealocationTimelineController {
    async handle(request: Request, response: Response): Promise<Response> {
        const companyId = await resolveReportCompanyId(request);
        const useCase = new RealocationTimelineUseCase();

        const results = await useCase.execute(companyId);

        return response.status(200).send(results);
    }
}

export { RealocationTimelineController };
