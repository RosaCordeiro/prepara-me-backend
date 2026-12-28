import { Request, Response } from "express";
import { container } from "tsyringe";

import { UpdateCategoryStatusUseCase } from "./UpdateCategoryStatusUseCase";

class UpdateCategoryStatusController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;
        const { status } = request.body;

        const updateCategoryStatusUseCase = container.resolve(
            UpdateCategoryStatusUseCase
        );

        const category = await updateCategoryStatusUseCase.execute(id, status);

        return response.status(200).json(category);
    }
}

export { UpdateCategoryStatusController };
