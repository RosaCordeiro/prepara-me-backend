import { ICreateWhistleblowingCategoryDTO } from "../dtos/ICreateWhistleblowingCategoryDTO";
import { WhistleblowingCategoryStatusEnum } from "../enums/WhistleblowingCategoryStatusEnum";
import { WhistleblowingCategory } from "../infra/typeorm/entities/WhistleblowingCategory";

interface IWhistleblowingCategoriesRepository {
    create(
        data: ICreateWhistleblowingCategoryDTO
    ): Promise<WhistleblowingCategory>;
    save(category: WhistleblowingCategory): Promise<WhistleblowingCategory>;
    findById(id: string): Promise<WhistleblowingCategory | undefined>;
    findAll(): Promise<WhistleblowingCategory[]>;
    findActive(): Promise<WhistleblowingCategory[]>;
    findAllPaginated(
        skip: number,
        limit: number
    ): Promise<[WhistleblowingCategory[], number]>;
    updateStatus(
        id: string,
        status: WhistleblowingCategoryStatusEnum
    ): Promise<WhistleblowingCategory>;
}

export { IWhistleblowingCategoriesRepository };
