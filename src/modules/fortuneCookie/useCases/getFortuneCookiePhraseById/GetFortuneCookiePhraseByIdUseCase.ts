import { inject, injectable } from "tsyringe";

import { FortuneCookiePhrase } from "@modules/fortuneCookie/infra/typeorm/entities/FortuneCookiePhrase";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import { AppError } from "@shared/errors/AppError";

@injectable()
class GetFortuneCookiePhraseByIdUseCase {
    constructor(
        @inject("FortuneCookiePhraseRepository")
        private fortuneCookiePhraseRepository: IFortuneCookiePhraseRepository
    ) {}

    async execute(id: string): Promise<FortuneCookiePhrase> {
        const phrase = await this.fortuneCookiePhraseRepository.findById(id);

        if (!phrase) {
            throw new AppError("Phrase not found", 404);
        }

        return phrase;
    }
}

export { GetFortuneCookiePhraseByIdUseCase };
