import { Router } from "express";

import { GetFortuneCookieStatusController } from "@modules/fortuneCookie/useCases/getFortuneCookieStatus/GetFortuneCookieStatusController";
import { OpenFortuneCookieController } from "@modules/fortuneCookie/useCases/openFortuneCookie/OpenFortuneCookieController";
import { ensuredAuthenticated } from "../middlewares/ensureAuthenticated";

const fortuneCookieRoutes = Router();

const getFortuneCookieStatusController = new GetFortuneCookieStatusController();
fortuneCookieRoutes.get(
    "/status",
    ensuredAuthenticated,
    getFortuneCookieStatusController.handle
);

const openFortuneCookieController = new OpenFortuneCookieController();
fortuneCookieRoutes.post(
    "/open",
    ensuredAuthenticated,
    openFortuneCookieController.handle
);

export { fortuneCookieRoutes };
