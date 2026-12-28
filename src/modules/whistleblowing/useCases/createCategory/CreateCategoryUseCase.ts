import { inject, injectable } from "tsyringe";

import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { AppError } from "@shared/errors/AppError";

@injectable()
class CreateCategoryUseCase {
    constructor(
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository
    ) {}

    async execute(name: string) {
        const trimmed = name?.trim();

        if (!trimmed) {
            throw new AppError("CATEGORY_NAME_REQUIRED");
        }

        if (trimmed.length > 120) {
            throw new AppError("CATEGORY_NAME_REQUIRED");
        }

        return this.categoriesRepository.create({ name: trimmed });
    }
}

export { CreateCategoryUseCase };
