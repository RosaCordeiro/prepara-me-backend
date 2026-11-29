import { Request, Response } from "express";
import { container } from "tsyringe";

import { GetFortuneCookiePhraseByIdUseCase } from "./GetFortuneCookiePhraseByIdUseCase";

class GetFortuneCookiePhraseByIdController {
    async handle(request: Request, response: Response): Promise<Response> {
        const getFortuneCookiePhraseByIdUseCase = container.resolve(
            GetFortuneCookiePhraseByIdUseCase
        );

        if (!request.params.id || request.params.id === "") {
            return response.status(400).json("Id is required");
        }

        const phrase = await getFortuneCookiePhraseByIdUseCase.execute(
            request.params.id
        );

        return response.status(200).json(phrase);
    }
}

export { GetFortuneCookiePhraseByIdController };
