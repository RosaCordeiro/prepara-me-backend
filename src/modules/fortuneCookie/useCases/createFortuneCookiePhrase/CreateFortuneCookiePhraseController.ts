import { Request, Response } from "express";
import { container } from "tsyringe";

import { CreateFortuneCookiePhraseUseCase } from "./CreateFortuneCookiePhraseUseCase";

class CreateFortuneCookiePhraseController {
    async handle(request: Request, response: Response): Promise<Response> {
        const createFortuneCookiePhraseUseCase = container.resolve(
            CreateFortuneCookiePhraseUseCase
        );

        const phrase = await createFortuneCookiePhraseUseCase.execute(
            request.body
        );

        const statusCode =
            request.body.id && request.body.id !== "" ? 200 : 201;

        return response.status(statusCode).json(phrase);
    }
}

export { CreateFortuneCookiePhraseController };
