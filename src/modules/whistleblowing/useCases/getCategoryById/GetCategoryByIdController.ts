import { Request, Response } from "express";
import { container } from "tsyringe";

import { GetCategoryByIdUseCase } from "./GetCategoryByIdUseCase";

class GetCategoryByIdController {
    async handle(request: Request, response: Response): Promise<Response> {
        const { id } = request.params;

        const getCategoryByIdUseCase = container.resolve(GetCategoryByIdUseCase);

        const category = await getCategoryByIdUseCase.execute(id);

        return response.status(200).json(category);
    }
}

export { GetCategoryByIdController };
