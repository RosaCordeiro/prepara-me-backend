import { inject, injectable } from "tsyringe";

import { IFortuneCookieOpeningRepository } from "@modules/fortuneCookie/repositories/IFortuneCookieOpeningRepository";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import {
    FORTUNE_COOKIE_TIMEZONE,
    getCivilDateSaoPaulo,
} from "@modules/fortuneCookie/utils/getCivilDateSaoPaulo";

interface IFortuneCookieStatusResponse {
    available: boolean;
    reason?: "ALREADY_OPENED" | "NO_ACTIVE_PHRASES";
    message?: string;
    openedOn?: string;
    timezone: string;
}

@injectable()
class GetFortuneCookieStatusUseCase {
    constructor(
        @inject("FortuneCookieOpeningRepository")
        private fortuneCookieOpeningRepository: IFortuneCookieOpeningRepository,
        @inject("FortuneCookiePhraseRepository")
        private fortuneCookiePhraseRepository: IFortuneCookiePhraseRepository
    ) {}

    async execute(userId: string): Promise<IFortuneCookieStatusResponse> {
        const openedOn = getCivilDateSaoPaulo();
        const existing =
            await this.fortuneCookieOpeningRepository.findByUserAndDay(
                userId,
                openedOn
            );

        if (existing) {
            return {
                available: false,
                reason: "ALREADY_OPENED",
                message: "Amanhã tem mais sorte",
                openedOn,
                timezone: FORTUNE_COOKIE_TIMEZONE,
            };
        }

        const activeCount =
            await this.fortuneCookiePhraseRepository.countActive();

        if (activeCount === 0) {
            return {
                available: false,
                reason: "NO_ACTIVE_PHRASES",
                message: "Biscoito da sorte indisponível",
                timezone: FORTUNE_COOKIE_TIMEZONE,
            };
        }

        return {
            available: true,
            timezone: FORTUNE_COOKIE_TIMEZONE,
        };
    }
}

export { GetFortuneCookieStatusUseCase };
