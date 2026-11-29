import { inject, injectable } from "tsyringe";

import { UserRealocatedEnum } from "@modules/accounts/enums/UserRealocatedEnum";
import { UserReturnEventTypeEnum } from "@modules/accounts/enums/UserReturnEventTypeEnum";
import { IUsersRealocatedLogRepository } from "@modules/accounts/repositories/IUsersRealocatedLogRepository";
import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { AppError } from "@shared/errors/AppError";

interface IDeclareEmploymentRequest {
    detailsOmitted?: boolean;
    companyName?: string;
    jobTitle?: string;
    sector?: string;
}

interface IDeclareEmploymentResponse {
    realocated: UserRealocatedEnum;
    eventId: string;
    type: UserReturnEventTypeEnum;
}

@injectable()
class DeclareEmploymentUseCase {
    constructor(
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("UsersRealocatedLogRepository")
        private usersRealocatedLogRepository: IUsersRealocatedLogRepository
    ) {}

    async execute(
        userId: string,
        data: IDeclareEmploymentRequest
    ): Promise<IDeclareEmploymentResponse> {
        const user = await this.usersRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        const detailsOmitted = Boolean(data.detailsOmitted);

        await this.usersRepository.create({
            ...user,
            realocated: UserRealocatedEnum.REALOCATED,
        });

        const log = await this.usersRealocatedLogRepository.create({
            userId,
            type: UserReturnEventTypeEnum.EMPLOYMENT,
            details_omitted: detailsOmitted,
            company_name: detailsOmitted
                ? undefined
                : data.companyName?.trim() || undefined,
            job_title: detailsOmitted
                ? undefined
                : data.jobTitle?.trim() || undefined,
            sector: detailsOmitted
                ? undefined
                : data.sector?.trim() || undefined,
        });

        return {
            realocated: UserRealocatedEnum.REALOCATED,
            eventId: log.id,
            type: UserReturnEventTypeEnum.EMPLOYMENT,
        };
    }
}

export { DeclareEmploymentUseCase };
