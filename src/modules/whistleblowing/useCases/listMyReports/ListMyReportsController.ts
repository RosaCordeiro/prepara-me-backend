import { Request, Response } from "express";
import { container } from "tsyringe";

import { parsePagination } from "@modules/whistleblowing/utils/pagination";
import { ListMyReportsUseCase } from "./ListMyReportsUseCase";

class ListMyReportsController {
    async handle(request: Request, response: Response): Promise<Response> {
        const pagination = parsePagination(request.query);

        const listMyReportsUseCase = container.resolve(ListMyReportsUseCase);

        const result = await listMyReportsUseCase.execute({
            userId: request.user.id,
            ...pagination,
        });

        return response.status(200).json(result);
    }
}

export { ListMyReportsController };
