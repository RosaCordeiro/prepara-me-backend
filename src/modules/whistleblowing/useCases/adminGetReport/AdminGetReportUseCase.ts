import { inject, injectable } from "tsyringe";

import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { mapAdminReport } from "@modules/whistleblowing/utils/mapReport";
import { AppError } from "@shared/errors/AppError";

@injectable()
class AdminGetReportUseCase {
    constructor(
        @inject("WhistleblowingReportsRepository")
        private reportsRepository: IWhistleblowingReportsRepository
    ) {}

    async execute(id: string) {
        if (!isUuid(id)) {
            throw new AppError("Report not found", 404);
        }

        const report = await this.reportsRepository.findById(id);

        if (!report) {
            throw new AppError("Report not found", 404);
        }

        return mapAdminReport(report);
    }
}

export { AdminGetReportUseCase };
