import { inject, injectable } from "tsyringe";

import { ICreateFortuneCookiePhraseDTO } from "@modules/fortuneCookie/dtos/ICreateFortuneCookiePhraseDTO";
import { FortuneCookiePhraseStatusEnum } from "@modules/fortuneCookie/enums/FortuneCookiePhraseStatusEnum";
import { FortuneCookiePhrase } from "@modules/fortuneCookie/infra/typeorm/entities/FortuneCookiePhrase";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import { AppError } from "@shared/errors/AppError";

@injectable()
class CreateFortuneCookiePhraseUseCase {
    constructor(
        @inject("FortuneCookiePhraseRepository")
        private fortuneCookiePhraseRepository: IFortuneCookiePhraseRepository
    ) {}

    async execute(
        data: ICreateFortuneCookiePhraseDTO
    ): Promise<FortuneCookiePhrase> {
        const text = data.text?.trim();

        if (!text) {
            throw new AppError("PHRASE_TEXT_REQUIRED");
        }

        const status =
            data.status || FortuneCookiePhraseStatusEnum.ACTIVE;

        if (
            !Object.values(FortuneCookiePhraseStatusEnum).includes(status)
        ) {
            throw new AppError("INVALID_PHRASE_STATUS");
        }

        if (data.id) {
            const existing = await this.fortuneCookiePhraseRepository.findById(
                data.id
            );

            if (!existing) {
                throw new AppError("Phrase not found", 404);
            }
        }

        return this.fortuneCookiePhraseRepository.create({
            id: data.id,
            text,
            status,
        });
    }
}

export { CreateFortuneCookiePhraseUseCase };
