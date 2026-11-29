import { inject, injectable } from "tsyringe";

import { FortuneCookiePhrase } from "@modules/fortuneCookie/infra/typeorm/entities/FortuneCookiePhrase";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";

@injectable()
class FindAllFortuneCookiePhrasesUseCase {
    constructor(
        @inject("FortuneCookiePhraseRepository")
        private fortuneCookiePhraseRepository: IFortuneCookiePhraseRepository
    ) {}

    async execute(): Promise<FortuneCookiePhrase[]> {
        return this.fortuneCookiePhraseRepository.findAll();
    }
}

export { FindAllFortuneCookiePhrasesUseCase };
