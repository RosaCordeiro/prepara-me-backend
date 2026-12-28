import { getRepository, Repository } from "typeorm";

import { ICreateWhistleblowingCategoryDTO } from "@modules/whistleblowing/dtos/ICreateWhistleblowingCategoryDTO";
import { WhistleblowingCategoryStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingCategoryStatusEnum";
import { IWhistleblowingCategoriesRepository } from "@modules/whistleblowing/repositories/IWhistleblowingCategoriesRepository";
import { WhistleblowingCategory } from "../entities/WhistleblowingCategory";

class WhistleblowingCategoriesRepository
    implements IWhistleblowingCategoriesRepository
{
    private repository: Repository<WhistleblowingCategory>;

    constructor() {
        this.repository = getRepository(WhistleblowingCategory);
    }

    async create(
        data: ICreateWhistleblowingCategoryDTO
    ): Promise<WhistleblowingCategory> {
        const category = this.repository.create({
            name: data.name,
            status: data.status || WhistleblowingCategoryStatusEnum.ACTIVE,
        });

        return this.repository.save(category);
    }

    async save(
        category: WhistleblowingCategory
    ): Promise<WhistleblowingCategory> {
        return this.repository.save(category);
    }

    async findById(
        id: string
    ): Promise<WhistleblowingCategory | undefined> {
        return this.repository.findOne(id);
    }

    async findAll(): Promise<WhistleblowingCategory[]> {
        return this.repository.find({
            order: { created_at: "DESC" },
        });
    }

    async findActive(): Promise<WhistleblowingCategory[]> {
        return this.repository.find({
            where: { status: WhistleblowingCategoryStatusEnum.ACTIVE },
            order: { name: "ASC" },
        });
    }

    async findAllPaginated(
        skip: number,
        limit: number
    ): Promise<[WhistleblowingCategory[], number]> {
        return this.repository.findAndCount({
            order: { created_at: "DESC" },
            skip,
            take: limit,
        });
    }

    async updateStatus(
        id: string,
        status: WhistleblowingCategoryStatusEnum
    ): Promise<WhistleblowingCategory> {
        const category = await this.findById(id);
        category.status = status;
        return this.repository.save(category);
    }
}

export { WhistleblowingCategoriesRepository };
