import { Request, Response } from "express";
import { container } from "tsyringe";

import { ListActiveCategoriesUseCase } from "./ListActiveCategoriesUseCase";

class ListActiveCategoriesController {
    async handle(request: Request, response: Response): Promise<Response> {
        const listActiveCategoriesUseCase = container.resolve(
            ListActiveCategoriesUseCase
        );

        const categories = await listActiveCategoriesUseCase.execute();

        return response.status(200).json(categories);
    }
}

export { ListActiveCategoriesController };
