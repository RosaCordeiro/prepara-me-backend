import { inject, injectable } from "tsyringe";

import { WhistleblowingReportStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingReportStatusEnum";
import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { isUuid } from "@modules/whistleblowing/utils/isUuid";
import { mapUserReport } from "@modules/whistleblowing/utils/mapReport";
import { AppError } from "@shared/errors/AppError";

@injectable()
class ResolveReportUseCase {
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

        if (report.status === WhistleblowingReportStatusEnum.RESOLVED) {
            throw new AppError("REPORT_ALREADY_RESOLVED");
        }

        const resolved = await this.reportsRepository.resolve(report);
        resolved.category = report.category;

        return mapUserReport(resolved);
    }
}

export { ResolveReportUseCase };
