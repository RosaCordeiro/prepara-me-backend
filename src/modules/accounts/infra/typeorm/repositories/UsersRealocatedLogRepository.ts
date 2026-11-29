import { getRepository, Repository } from "typeorm";

import { ICreateUserRealocatedLogDTO } from "@modules/accounts/dtos/ICreateUserRealocatedLogDTO";
import { UserReturnEventTypeEnum } from "@modules/accounts/enums/UserReturnEventTypeEnum";
import { IUsersRealocatedLogRepository } from "@modules/accounts/repositories/IUsersRealocatedLogRepository";
import { UserRealocatedLog } from "../entities/UserRealocatedLog";

class UsersRealocatedLogRepository implements IUsersRealocatedLogRepository {
    private repository: Repository<UserRealocatedLog>;

    constructor() {
        this.repository = getRepository(UserRealocatedLog);
    }

    async create({
        userId,
        type = UserReturnEventTypeEnum.EMPLOYMENT,
        company_name,
        job_title,
        sector,
        details_omitted = false,
        entrepreneurship_description,
        id,
    }: ICreateUserRealocatedLogDTO): Promise<UserRealocatedLog> {
        const userRealocatedLog = this.repository.create({
            id,
            userId,
            type,
            company_name,
            job_title,
            sector,
            details_omitted,
            entrepreneurship_description,
        });

        return this.repository.save(userRealocatedLog);
    }

    async countDistinctUsersWithReturnLogs(userIds: string[]): Promise<number> {
        if (!userIds.length) {
            return 0;
        }

        const result = await this.repository
            .createQueryBuilder("url")
            .select("COUNT(DISTINCT url.userId)", "count")
            .where("url.userId IN (:...userIds)", { userIds })
            .andWhere("url.type IN (:...types)", {
                types: [
                    UserReturnEventTypeEnum.EMPLOYMENT,
                    UserReturnEventTypeEnum.ENTREPRENEURSHIP,
                ],
            })
            .getRawOne();

        return Number(result?.count || 0);
    }
}

export { UsersRealocatedLogRepository };
