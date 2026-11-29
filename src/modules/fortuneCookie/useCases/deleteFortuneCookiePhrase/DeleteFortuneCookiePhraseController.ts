import { Request, Response } from "express";
import { container } from "tsyringe";

import { DeleteFortuneCookiePhraseUseCase } from "./DeleteFortuneCookiePhraseUseCase";

class DeleteFortuneCookiePhraseController {
    async handle(request: Request, response: Response): Promise<Response> {
        const deleteFortuneCookiePhraseUseCase = container.resolve(
            DeleteFortuneCookiePhraseUseCase
        );

        if (!request.params.id || request.params.id === "") {
            return response.status(400).json("Id is required");
        }

        const phrase = await deleteFortuneCookiePhraseUseCase.execute(
            request.params.id
        );

        return response.status(200).json(phrase);
    }
}

export { DeleteFortuneCookiePhraseController };
