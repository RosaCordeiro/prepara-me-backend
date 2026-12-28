import { inject, injectable } from "tsyringe";

import { WhistleblowingCategoryStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingCategoryStatusEnum";
import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { AppError } from "@shared/errors/AppError";

@injectable()
class UpdateCategoryStatusUseCase {
    constructor(
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository
    ) {}

    async execute(id: string, status: WhistleblowingCategoryStatusEnum) {
        if (!isUuid(id)) {
            throw new AppError("Category not found", 404);
        }

        const category = await this.categoriesRepository.findById(id);

        if (!category) {
            throw new AppError("Category not found", 404);
        }

        if (
            !Object.values(WhistleblowingCategoryStatusEnum).includes(status)
        ) {
            throw new AppError("INVALID_CATEGORY_STATUS");
        }

        return this.categoriesRepository.updateStatus(id, status);
    }
}

export { UpdateCategoryStatusUseCase };
