import { inject, injectable } from "tsyringe";

import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { WhistleblowingCategoryStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingCategoryStatusEnum";
import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { hasCompany } from "@modules/whistleblowing/utils/hasCompany";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { mapUserReport } from "@modules/whistleblowing/utils/mapReport";
import { AppError } from "@shared/errors/AppError";

interface IRequest {
    userId: string;
    categoryId: string;
    description: string;
}

@injectable()
class CreateReportUseCase {
    constructor(
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository,
        @inject("WhistleblowingReportsRepository")
        private reportsRepository: IWhistleblowingReportsRepository
    ) {}

    async execute({ userId, categoryId, description }: IRequest) {
        const user = await this.usersRepository.findById(userId);

        if (!user || !hasCompany(user.companyId)) {
            throw new AppError("CHANNEL_REQUIRES_COMPANY");
        }

        if (!isUuid(categoryId)) {
            throw new AppError("CATEGORY_NOT_AVAILABLE");
        }

        const category = await this.categoriesRepository.findById(categoryId);

        if (
            !category ||
            category.status !== WhistleblowingCategoryStatusEnum.ACTIVE
        ) {
            throw new AppError("CATEGORY_NOT_AVAILABLE");
        }

        const text = description?.trim();

        if (!text) {
            throw new AppError("DESCRIPTION_REQUIRED");
        }

        if (text.length > 5000) {
            throw new AppError("DESCRIPTION_TOO_LONG");
        }

        const report = await this.reportsRepository.create({
            author_id: user.id,
            company_id: user.companyId,
            category_id: category.id,
            description: text,
        });

        report.category = category;

        return mapUserReport(report);
    }
}

export { CreateReportUseCase };
