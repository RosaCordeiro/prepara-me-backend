import { Request, Response } from "express";
import { container } from "tsyringe";

import { parsePagination } from "@modules/whistleblowing/utils/pagination";
import { AdminListReportsUseCase } from "./AdminListReportsUseCase";

class AdminListReportsController {
    async handle(request: Request, response: Response): Promise<Response> {
        const pagination = parsePagination(request.query);

        const adminListReportsUseCase = container.resolve(
            AdminListReportsUseCase
        );

        const result = await adminListReportsUseCase.execute(pagination);

        return response.status(200).json(result);
    }
}

export { AdminListReportsController };
