import { getRepository, Repository } from "typeorm";

import { ICreateFortuneCookiePhraseDTO } from "@modules/fortuneCookie/dtos/ICreateFortuneCookiePhraseDTO";
import { FortuneCookiePhraseStatusEnum } from "@modules/fortuneCookie/enums/FortuneCookiePhraseStatusEnum";
import { IFortuneCookiePhraseRepository } from "@modules/fortuneCookie/repositories/IFortuneCookiePhraseRepository";
import { FortuneCookiePhrase } from "../entities/FortuneCookiePhrase";

class FortuneCookiePhraseRepository implements IFortuneCookiePhraseRepository {
    private repository: Repository<FortuneCookiePhrase>;

    constructor() {
        this.repository = getRepository(FortuneCookiePhrase);
    }

    async create(
        data: ICreateFortuneCookiePhraseDTO
    ): Promise<FortuneCookiePhrase> {
        const phrase = this.repository.create(data);
        return this.repository.save(phrase);
    }

    async findAll(): Promise<FortuneCookiePhrase[]> {
        return this.repository.find({
            order: { created_at: "DESC" },
        });
    }

    async findById(id: string): Promise<FortuneCookiePhrase | undefined> {
        return this.repository.findOne(id);
    }

    async findRandomActive(): Promise<FortuneCookiePhrase | undefined> {
        return this.repository
            .createQueryBuilder("phrase")
            .where("phrase.status = :status", {
                status: FortuneCookiePhraseStatusEnum.ACTIVE,
            })
            .orderBy("RANDOM()")
            .limit(1)
            .getOne();
    }

    async countActive(): Promise<number> {
        return this.repository.count({
            where: { status: FortuneCookiePhraseStatusEnum.ACTIVE },
        });
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }
}

export { FortuneCookiePhraseRepository };
