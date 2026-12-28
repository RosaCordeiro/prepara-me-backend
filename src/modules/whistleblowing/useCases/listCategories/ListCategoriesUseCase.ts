import { inject, injectable } from "tsyringe";

import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";

interface IRequest {
    page: number;
    limit: number;
    skip: number;
}

@injectable()
class ListCategoriesUseCase {
    constructor(
        @inject("WhistleblowingCategoriesRepository")
        private categoriesRepository: IWhistleblowingCategoriesRepository
    ) {}

    async execute({ page, limit, skip }: IRequest) {
        const [items, total] =
            await this.categoriesRepository.findAllPaginated(skip, limit);

        return { items, page, limit, total };
    }
}

export { ListCategoriesUseCase };
