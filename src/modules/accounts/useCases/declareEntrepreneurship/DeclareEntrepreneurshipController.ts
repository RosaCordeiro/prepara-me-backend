import { Request, Response } from "express";
import { container } from "tsyringe";

import { DeclareEntrepreneurshipUseCase } from "./DeclareEntrepreneurshipUseCase";

class DeclareEntrepreneurshipController {
    async handle(request: Request, response: Response): Promise<Response> {
        const declareEntrepreneurshipUseCase = container.resolve(
            DeclareEntrepreneurshipUseCase
        );

        const result = await declareEntrepreneurshipUseCase.execute(
            request.user.id,
            request.body
        );

        return response.status(200).json(result);
    }
}

export { DeclareEntrepreneurshipController };
