import { Request, Response } from "express";
import { container } from "tsyringe";

import { DeclareEmploymentUseCase } from "./DeclareEmploymentUseCase";

class DeclareEmploymentController {
    async handle(request: Request, response: Response): Promise<Response> {
        const declareEmploymentUseCase = container.resolve(
            DeclareEmploymentUseCase
        );

        const result = await declareEmploymentUseCase.execute(
            request.user.id,
            request.body
        );

        return response.status(200).json(result);
    }
}

export { DeclareEmploymentController };
