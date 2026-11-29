import { inject, injectable } from "tsyringe";
import { QueryFailedError } from "typeorm";

import { IFortuneCookieOpeningRepository } from "@modules/fortuneCookie/repositories/IFortuneCookieOpeningRepository";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import {
    FORTUNE_COOKIE_TIMEZONE,
    getCivilDateSaoPaulo,
} from "@modules/fortuneCookie/utils/getCivilDateSaoPaulo";
import { AppError } from "@shared/errors/AppError";

interface IOpenFortuneCookieResponse {
    phrase: {
        id: string;
        text: string;
    };
    openedOn: string;
    timezone: string;
}

@injectable()
class OpenFortuneCookieUseCase {
    constructor(
        @inject("FortuneCookieOpeningRepository")
        private fortuneCookieOpeningRepository: IFortuneCookieOpeningRepository,
        @inject("FortuneCookiePhraseRepository")
        private fortuneCookiePhraseRepository: IFortuneCookiePhraseRepository
    ) {}

    async execute(userId: string): Promise<IOpenFortuneCookieResponse> {
        const openedOn = getCivilDateSaoPaulo();

        const existing =
            await this.fortuneCookieOpeningRepository.findByUserAndDay(
                userId,
                openedOn
            );

        if (existing) {
            throw new AppError("FORTUNE_ALREADY_OPENED", 409);
        }

        const phrase =
            await this.fortuneCookiePhraseRepository.findRandomActive();

        if (!phrase) {
            throw new AppError("FORTUNE_UNAVAILABLE");
        }

        try {
            await this.fortuneCookieOpeningRepository.create({
                userId,
                phraseId: phrase.id,
                opened_on: openedOn,
            });
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                (error as QueryFailedError & { code?: string }).code === "23505"
            ) {
                throw new AppError("FORTUNE_ALREADY_OPENED", 409);
            }

            throw error;
        }

        return {
            phrase: {
                id: phrase.id,
                text: phrase.text,
            },
            openedOn,
            timezone: FORTUNE_COOKIE_TIMEZONE,
        };
    }
}

export { OpenFortuneCookieUseCase };
