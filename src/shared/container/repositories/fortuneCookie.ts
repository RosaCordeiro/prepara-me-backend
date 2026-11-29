import { container } from "tsyringe";

import { IFortuneCookieOpeningRepository } from "@modules/fortuneCookie/repositories/IFortuneCookieOpeningRepository";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import { FortuneCookieOpeningRepository } from "@modules/fortuneCookie/infra/typeorm/repositories/FortuneCookieOpeningRepository";
import { FortuneCookiePhraseRepository } from "@modules/fortuneCookie/infra/typeorm/repositories/FortuneCookiePhraseRepository";

container.registerSingleton<IFortuneCookiePhraseRepository>(
    "FortuneCookiePhraseRepository",
    FortuneCookiePhraseRepository
);

container.registerSingleton<IFortuneCookieOpeningRepository>(
    "FortuneCookieOpeningRepository",
    FortuneCookieOpeningRepository
);
