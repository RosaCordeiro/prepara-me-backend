import { inject, injectable } from "tsyringe";

import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { AppError } from "@shared/errors/AppError";

@injectable()
class GetCategoryByIdUseCase {
    constructor(
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository
    ) {}

    async execute(id: string) {
        if (!isUuid(id)) {
            throw new AppError("Category not found", 404);
        }

        const category = await this.categoriesRepository.findById(id);

        if (!category) {
            throw new AppError("Category not found", 404);
        }

        return category;
    }
}

export { GetCategoryByIdUseCase };
