import { Request, Response } from "express";
import { container } from "tsyringe";

import { GetFortuneCookieStatusUseCase } from "./GetFortuneCookieStatusUseCase";

class GetFortuneCookieStatusController {
    async handle(request: Request, response: Response): Promise<Response> {
        const getFortuneCookieStatusUseCase = container.resolve(
            GetFortuneCookieStatusUseCase
        );

        const status = await getFortuneCookieStatusUseCase.execute(
            request.user.id
        );

        return response.status(200).json(status);
    }
}

export { GetFortuneCookieStatusController };
