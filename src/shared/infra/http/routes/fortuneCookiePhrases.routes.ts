import { Router } from "express";

import { CreateFortuneCookiePhraseController } from "@modules/fortuneCookie/useCases/createFortuneCookiePhrase/CreateFortuneCookiePhraseController";
import { DeleteFortuneCookiePhraseController } from "@modules/fortuneCookie/useCases/deleteFortuneCookiePhrase/DeleteFortuneCookiePhraseController";
import { FindAllFortuneCookiePhrasesController } from "@modules/fortuneCookie/useCases/findAllFortuneCookiePhrases/FindAllFortuneCookiePhrasesController";
import { GetFortuneCookiePhraseByIdController } from "@modules/fortuneCookie/useCases/getFortuneCookiePhraseById/GetFortuneCookiePhraseByIdController";
import { ensureAdmin } from "../middlewares/ensureAdmin";
import { ensuredAuthenticated } from "../middlewares/ensureAuthenticated";

const fortuneCookiePhrasesRoutes = Router();

const createFortuneCookiePhraseController =
    new CreateFortuneCookiePhraseController();
fortuneCookiePhrasesRoutes.post(
    "/",
    ensuredAuthenticated,
    ensureAdmin,
    createFortuneCookiePhraseController.handle
);

const findAllFortuneCookiePhrasesController =
    new FindAllFortuneCookiePhrasesController();
fortuneCookiePhrasesRoutes.get(
    "/",
    ensuredAuthenticated,
    ensureAdmin,
    findAllFortuneCookiePhrasesController.handle
);

const getFortuneCookiePhraseByIdController =
    new GetFortuneCookiePhraseByIdController();
fortuneCookiePhrasesRoutes.get(
    "/:id",
    ensuredAuthenticated,
    ensureAdmin,
    getFortuneCookiePhraseByIdController.handle
);

const deleteFortuneCookiePhraseController =
    new DeleteFortuneCookiePhraseController();
fortuneCookiePhrasesRoutes.delete(
    "/:id",
    ensuredAuthenticated,
    ensureAdmin,
    deleteFortuneCookiePhraseController.handle
);

export { fortuneCookiePhrasesRoutes };
