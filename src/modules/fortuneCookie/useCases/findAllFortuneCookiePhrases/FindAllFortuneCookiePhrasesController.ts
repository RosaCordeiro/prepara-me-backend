import { Request, Response } from "express";
import { container } from "tsyringe";

import { FindAllFortuneCookiePhrasesUseCase } from "./FindAllFortuneCookiePhrasesUseCase";

class FindAllFortuneCookiePhrasesController {
    async handle(request: Request, response: Response): Promise<Response> {
        const findAllFortuneCookiePhrasesUseCase = container.resolve(
            FindAllFortuneCookiePhrasesUseCase
        );

        const phrases = await findAllFortuneCookiePhrasesUseCase.execute();

        return response.status(200).json(phrases);
    }
}

export { FindAllFortuneCookiePhrasesController };
