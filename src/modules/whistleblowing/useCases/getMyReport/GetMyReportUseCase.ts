import { inject, injectable } from "tsyringe";

import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { mapUserReport } from "@modules/whistleblowing/utils/mapReport";
import { AppError } from "@shared/errors/AppError";

@injectable()
class GetMyReportUseCase {
    constructor(
        @inject("WhistleblowingReportsRepository")
        private reportsRepository: IWhistleblowingReportsRepository
    ) {}

    async execute(userId: string, reportId: string) {
        if (!isUuid(reportId)) {
            throw new AppError("Report not found", 404);
        }

        const report = await this.reportsRepository.findById(reportId);

        if (!report || report.author_id !== userId) {
            throw new AppError("Report not found", 404);
        }

        return mapUserReport(report);
    }
}

export { GetMyReportUseCase };
