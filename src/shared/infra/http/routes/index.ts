import { Router } from "express";

import { authenticateRoutes } from "./autheticate.routes";
import { specialistsRoutes } from "./specialists.routes";
import { passwordRoutes } from "./password.routes";
import { productsRoutes } from "./products.routes";
import { companiesRoutes } from "./companies.routes";
import { segmentsRoutes } from "./segments.routes";
import { subsegmentsRoutes } from "./subsegments.routes";
import { subscriptionPlansRoutes } from "./subscriptionPlans.routes";
import { usersRoutes } from "./users.routes";
import { reportsRoutes } from "./reports.routes";
import { ordersRoutes } from "./orders.routes";
import { resumesRoutes } from "./resumes.routes";
import { clicksRoutes } from "./clicks.routes";
import { mentoringRoutes } from "./mentoring.routes";
import { interviewRoutes } from "./interview.route";
import { materialRoutes } from "./materials.routes";
import { fortuneCookiePhrasesRoutes } from "./fortuneCookiePhrases.routes";
import { fortuneCookieRoutes } from "./fortuneCookie.routes";
import { whistleblowingRoutes } from "./whistleblowing.routes";
import { adminBackupRoutes } from "./adminBackups.routes";

const router = Router();

router.use("/specialists", specialistsRoutes);
router.use("/products", productsRoutes);
router.use("/companies", companiesRoutes);
router.use("/segments", segmentsRoutes);
router.use("/subsegments", subsegmentsRoutes);
router.use("/subscriptionPlans", subscriptionPlansRoutes);
router.use("/password", passwordRoutes);
router.use("/users", usersRoutes);
router.use("/reports", reportsRoutes);
router.use("/orders", ordersRoutes);
router.use("/resumes", resumesRoutes);
router.use("/clicks", clicksRoutes);
router.use("/mentoring", mentoringRoutes);
router.use("/interview", interviewRoutes);
router.use("/materials", materialRoutes);
router.use("/fortune-cookie-phrases", fortuneCookiePhrasesRoutes);
router.use("/fortune-cookie", fortuneCookieRoutes);
router.use("/whistleblowing", whistleblowingRoutes);
router.use("/admin/backups", adminBackupRoutes);

router.use(authenticateRoutes);

export { router };
