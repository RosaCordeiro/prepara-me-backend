import { inject, injectable } from "tsyringe";

import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { hasCompany } from "@modules/whistleblowing/utils/hasCompany";
import { mapUserReport } from "@modules/whistleblowing/utils/mapReport";
import { AppError } from "@shared/errors/AppError";

interface IRequest {
    userId: string;
    page: number;
    limit: number;
    skip: number;
}

@injectable()
class ListMyReportsUseCase {
    constructor(
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("WhistleblowingReportsRepository")
        private reportsRepository: IWhistleblowingReportsRepository
    ) {}

    async execute({ userId, page, limit, skip }: IRequest) {
        const user = await this.usersRepository.findById(userId);

        if (!user || !hasCompany(user.companyId)) {
            throw new AppError("CHANNEL_REQUIRES_COMPANY");
        }

        const [reports, total] =
            await this.reportsRepository.findByAuthorPaginated(
                userId,
                skip,
                limit
            );

        return {
            items: reports.map(mapUserReport),
            page,
            limit,
            total,
        };
    }
}

export { ListMyReportsUseCase };
