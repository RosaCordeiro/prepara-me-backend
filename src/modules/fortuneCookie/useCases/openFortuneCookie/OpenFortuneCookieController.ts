import { Request, Response } from "express";
import { container } from "tsyringe";

import { OpenFortuneCookieUseCase } from "./OpenFortuneCookieUseCase";

class OpenFortuneCookieController {
    async handle(request: Request, response: Response): Promise<Response> {
        const openFortuneCookieUseCase = container.resolve(
            OpenFortuneCookieUseCase
        );

        const result = await openFortuneCookieUseCase.execute(request.user.id);

        return response.status(200).json(result);
    }
}

export { OpenFortuneCookieController };
