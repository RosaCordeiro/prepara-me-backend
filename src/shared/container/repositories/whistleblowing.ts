import { container } from "tsyringe";

import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { WhistleblowingCategoriesRepository } from "@modules/whistleblowing/infra/typeorm/repositories/WhistleblowingCategoriesRepository";
import { WhistleblowingReportsRepository } from "@modules/whistleblowing/infra/typeorm/repositories/WhistleblowingReportsRepository";

container.registerSingleton<IWhistleblowingCategoriesRepository>(
    "WhistleblowingCategoriesRepository",
    WhistleblowingCategoriesRepository
);

container.registerSingleton<IWhistleblowingReportsRepository>(
    "WhistleblowingReportsRepository",
    WhistleblowingReportsRepository
);
