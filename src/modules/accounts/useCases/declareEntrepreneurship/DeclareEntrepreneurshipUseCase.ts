import { inject, injectable } from "tsyringe";

import { UserReturnEventTypeEnum } from "@modules/accounts/enums/UserReturnEventTypeEnum";
import { IUsersRealocatedLogRepository } from "@modules/accounts/repositories/IUsersRealocatedLogRepository";
import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { AppError } from "@shared/errors/AppError";

interface IDeclareEntrepreneurshipRequest {
    description?: string;
}

interface IDeclareEntrepreneurshipResponse {
    type: UserReturnEventTypeEnum;
    eventId: string;
    realocated: string;
}

@injectable()
class DeclareEntrepreneurshipUseCase {
    constructor(
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("UsersRealocatedLogRepository")
        private usersRealocatedLogRepository: IUsersRealocatedLogRepository
    ) {}

    async execute(
        userId: string,
        data: IDeclareEntrepreneurshipRequest
    ): Promise<IDeclareEntrepreneurshipResponse> {
        const description = data.description?.trim();

        if (!description) {
            throw new AppError("ENTREPRENEURSHIP_DESCRIPTION_REQUIRED");
        }

        const user = await this.usersRepository.findById(userId);

        if (!user) {
            throw new AppError("User not found", 404);
        }

        const log = await this.usersRealocatedLogRepository.create({
            userId,
            type: UserReturnEventTypeEnum.ENTREPRENEURSHIP,
            details_omitted: false,
            entrepreneurship_description: description,
        });

        return {
            type: UserReturnEventTypeEnum.ENTREPRENEURSHIP,
            eventId: log.id,
            realocated: user.realocated,
        };
    }
}

export { DeclareEntrepreneurshipUseCase };
