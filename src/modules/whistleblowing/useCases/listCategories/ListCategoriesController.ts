import { Request, Response } from "express";
import { container } from "tsyringe";

import { parsePagination } from "@modules/whistleblowing/utils/pagination";
import { ListCategoriesUseCase } from "./ListCategoriesUseCase";

class ListCategoriesController {
    async handle(request: Request, response: Response): Promise<Response> {
        const pagination = parsePagination(request.query);

        const listCategoriesUseCase = container.resolve(ListCategoriesUseCase);

        const result = await listCategoriesUseCase.execute(pagination);

        return response.status(200).json(result);
    }
}

export { ListCategoriesController };
