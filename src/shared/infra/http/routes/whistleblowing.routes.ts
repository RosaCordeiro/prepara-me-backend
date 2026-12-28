import { Router } from "express";

import { AdminGetReportController } from "@modules/whistleblowing/useCases/adminGetReport/AdminGetReportController";
import { AdminListReportsController } from "@modules/whistleblowing/useCases/adminListReports/AdminListReportsController";
import { CompanyReportController } from "@modules/whistleblowing/useCases/companyReport/CompanyReportController";
import { CreateCategoryController } from "@modules/whistleblowing/useCases/createCategory/CreateCategoryController";
import { CreateReportController } from "@modules/whistleblowing/useCases/createReport/CreateReportController";
import { GetCategoryByIdController } from "@modules/whistleblowing/useCases/getCategoryById/GetCategoryByIdController";
import { GetMyReportController } from "@modules/whistleblowing/useCases/getMyReport/GetMyReportController";
import { ListActiveCategoriesController } from "@modules/whistleblowing/useCases/listActiveCategories/ListActiveCategoriesController";
import { ListCategoriesController } from "@modules/whistleblowing/useCases/listCategories/ListCategoriesController";
import { ListMyReportsController } from "@modules/whistleblowing/useCases/listMyReports/ListMyReportsController";
import { ResolveReportController } from "@modules/whistleblowing/useCases/resolveReport/ResolveReportController";
import { UpdateCategoryController } from "@modules/whistleblowing/useCases/updateCategory/UpdateCategoryController";
import { UpdateCategoryStatusController } from "@modules/whistleblowing/useCases/updateCategoryStatus/UpdateCategoryStatusController";

import { ensureAdmin } from "../middlewares/ensureAdmin";
import { ensureCompanyAdmin } from "../middlewares/ensureCompanyAdmin";
import { ensuredAuthenticated } from "../middlewares/ensureAuthenticated";
import { ensureUser } from "../middlewares/ensureUser";

const whistleblowingRoutes = Router();

const listActiveCategoriesController = new ListActiveCategoriesController();
whistleblowingRoutes.get(
    "/categories",
    ensuredAuthenticated,
    ensureUser,
    listActiveCategoriesController.handle
);

const listMyReportsController = new ListMyReportsController();
whistleblowingRoutes.get(
    "/reports/mine",
    ensuredAuthenticated,
    ensureUser,
    listMyReportsController.handle
);

const getMyReportController = new GetMyReportController();
whistleblowingRoutes.get(
    "/reports/mine/:id",
    ensuredAuthenticated,
    ensureUser,
    getMyReportController.handle
);

const createReportController = new CreateReportController();
whistleblowingRoutes.post(
    "/reports",
    ensuredAuthenticated,
    ensureUser,
    createReportController.handle
);

const resolveReportController = new ResolveReportController();
whistleblowingRoutes.put(
    "/reports/mine/:id/resolve",
    ensuredAuthenticated,
    ensureUser,
    resolveReportController.handle
);

const companyReportController = new CompanyReportController();
whistleblowingRoutes.get(
    "/report",
    ensuredAuthenticated,
    ensureCompanyAdmin,
    companyReportController.handle
);

const listCategoriesController = new ListCategoriesController();
whistleblowingRoutes.get(
    "/admin/categories",
    ensuredAuthenticated,
    ensureAdmin,
    listCategoriesController.handle
);

const getCategoryByIdController = new GetCategoryByIdController();
whistleblowingRoutes.get(
    "/admin/categories/:id",
    ensuredAuthenticated,
    ensureAdmin,
    getCategoryByIdController.handle
);

const createCategoryController = new CreateCategoryController();
whistleblowingRoutes.post(
    "/admin/categories",
    ensuredAuthenticated,
    ensureAdmin,
    createCategoryController.handle
);

const updateCategoryController = new UpdateCategoryController();
whistleblowingRoutes.put(
    "/admin/categories/:id",
    ensuredAuthenticated,
    ensureAdmin,
    updateCategoryController.handle
);

const updateCategoryStatusController = new UpdateCategoryStatusController();
whistleblowingRoutes.patch(
    "/admin/categories/:id/status",
    ensuredAuthenticated,
    ensureAdmin,
    updateCategoryStatusController.handle
);

const adminListReportsController = new AdminListReportsController();
whistleblowingRoutes.get(
    "/admin/reports",
    ensuredAuthenticated,
    ensureAdmin,
    adminListReportsController.handle
);

const adminGetReportController = new AdminGetReportController();
whistleblowingRoutes.get(
    "/admin/reports/:id",
    ensuredAuthenticated,
    ensureAdmin,
    adminGetReportController.handle
);

export { whistleblowingRoutes };
