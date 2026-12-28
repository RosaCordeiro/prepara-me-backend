import { inject, injectable } from "tsyringe";

import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { hasCompany } from "@modules/whistleblowing/utils/hasCompany";
import { AppError } from "@shared/errors/AppError";

const MINIMUM_SAMPLE = 5;

@injectable()
class CompanyReportUseCase {
    constructor(
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("WhistleblowingReportsRepository")
        private reportsRepository: IWhistleblowingReportsRepository
    ) {}

    async execute(userId: string) {
        const user = await this.usersRepository.findById(userId);

        if (!user || !hasCompany(user.companyId)) {
            throw new AppError("CHANNEL_REQUIRES_COMPANY");
        }

        const items = await this.reportsRepository.countByCompanyAndCategory(
            user.companyId,
            MINIMUM_SAMPLE
        );

        return { items };
    }
}

export { CompanyReportUseCase };
