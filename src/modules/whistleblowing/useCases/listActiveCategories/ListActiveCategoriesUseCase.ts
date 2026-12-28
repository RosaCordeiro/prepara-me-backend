import { inject, injectable } from "tsyringe";

import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";

@injectable()
class ListActiveCategoriesUseCase {
    constructor(
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository
    ) {}

    async execute() {
        const categories = await this.categoriesRepository.findActive();

        return categories.map((category) => ({
            id: category.id,
            name: category.name,
        }));
    }
}

export { ListActiveCategoriesUseCase };
