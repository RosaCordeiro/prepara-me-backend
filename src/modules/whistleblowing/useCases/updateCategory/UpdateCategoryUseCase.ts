import { inject, injectable } from "tsyringe";

import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { AppError } from "@shared/errors/AppError";

@injectable()
class UpdateCategoryUseCase {
    constructor(
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository
    ) {}

    async execute(id: string, name: string) {
        if (!isUuid(id)) {
            throw new AppError("Category not found", 404);
        }

        const category = await this.categoriesRepository.findById(id);

        if (!category) {
            throw new AppError("Category not found", 404);
        }

        const trimmed = name?.trim();

        if (!trimmed || trimmed.length > 120) {
            throw new AppError("CATEGORY_NAME_REQUIRED");
        }

        category.name = trimmed;

        return this.categoriesRepository.save(category);
    }
}

export { UpdateCategoryUseCase };
