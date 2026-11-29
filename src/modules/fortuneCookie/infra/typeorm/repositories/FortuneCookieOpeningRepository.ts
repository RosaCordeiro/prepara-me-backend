import { getRepository, Repository } from "typeorm";

import { ICreateFortuneCookieOpeningDTO } from "@modules/fortuneCookie/dtos/ICreateFortuneCookieOpeningDTO";
import { IFortuneCookieOpeningRepository } from "@modules/fortuneCookie/repositories/IFortuneCookieOpeningRepository";
import { FortuneCookieOpening } from "../entities/FortuneCookieOpening";

class FortuneCookieOpeningRepository implements IFortuneCookieOpeningRepository {
    private repository: Repository<FortuneCookieOpening>;

    constructor() {
        this.repository = getRepository(FortuneCookieOpening);
    }

    async create(
        data: ICreateFortuneCookieOpeningDTO
    ): Promise<FortuneCookieOpening> {
        const opening = this.repository.create(data);
        return this.repository.save(opening);
    }

    async findByUserAndDay(
        userId: string,
        openedOn: string
    ): Promise<FortuneCookieOpening | undefined> {
        return this.repository.findOne({
            where: { userId, opened_on: openedOn },
        });
    }
}

export { FortuneCookieOpeningRepository };
