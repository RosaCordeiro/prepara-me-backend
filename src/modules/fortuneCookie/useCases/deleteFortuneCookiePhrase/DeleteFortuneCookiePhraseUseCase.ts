import { inject, injectable } from "tsyringe";

import { FortuneCookiePhraseStatusEnum } from "@modules/fortuneCookie/enums/FortuneCookiePhraseStatusEnum";
import { FortuneCookiePhrase } from "@modules/fortuneCookie/infra/typeorm/entities/FortuneCookiePhrase";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import { AppError } from "@shared/errors/AppError";

@injectable()
class DeleteFortuneCookiePhraseUseCase {
    constructor(
        @inject("FortuneCookiePhraseRepository")
        private fortuneCookiePhraseRepository: IFortuneCookiePhraseRepository
    ) {}

    async execute(id: string): Promise<FortuneCookiePhrase> {
        const phrase = await this.fortuneCookiePhraseRepository.findById(id);

        if (!phrase) {
            throw new AppError("Phrase not found", 404);
        }

        return this.fortuneCookiePhraseRepository.create({
            id: phrase.id,
            text: phrase.text,
            status: FortuneCookiePhraseStatusEnum.INACTIVE,
        });
    }
}

export { DeleteFortuneCookiePhraseUseCase };
