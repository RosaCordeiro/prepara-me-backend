import { inject, injectable } from "tsyringe";

import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { mapAdminReport } from "@modules/whistleblowing/utils/mapReport";

interface IRequest {
    page: number;
    limit: number;
    skip: number;
}

@injectable()
class AdminListReportsUseCase {
    constructor(
        @inject("WhistleblowingReportsRepository")
        private reportsRepository: IWhistleblowingReportsRepository
    ) {}

    async execute({ page, limit, skip }: IRequest) {
        const [reports, total] = await this.reportsRepository.findAllPaginated(
            skip,
            limit
        );

        return {
            items: reports.map(mapAdminReport),
            page,
            limit,
            total,
        };
    }
}

export { AdminListReportsUseCase };
