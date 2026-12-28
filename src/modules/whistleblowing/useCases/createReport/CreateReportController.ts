import { Request, Response } from "express";
import { container } from "tsyringe";

import { CreateReportUseCase } from "./CreateReportUseCase";

class CreateReportController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { categoryId, description } = request.body;

        const createReportUseCase = container.resolve(CreateReportUseCase);

        const report = await createReportUseCase.execute({
            userId: request.user.id,
            categoryId,
            description,
        });

        return response.status(201).json(report);
    }
}

export { CreateReportController };
