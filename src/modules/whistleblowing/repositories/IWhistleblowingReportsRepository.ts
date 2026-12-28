import { ICompanyReportItemDTO } from "../dtos/ICompanyReportItemDTO";
import { ICreateWhistleblowingReportDTO } from "../dtos/ICreateWhistleblowingReportDTO";
import { WhistleblowingReport } from "../infra/typeorm/entities/WhistleblowingReport";

interface IWhistleblowingReportsRepository {
    create(data: ICreateWhistleblowingReportDTO): Promise<WhistleblowingReport>;
    findById(id: string): Promise<WhistleblowingReport | undefined>;
    findByAuthorPaginated(
        authorId: string,
        skip: number,
        limit: number
    ): Promise<[WhistleblowingReport[], number]>;
    findAllPaginated(
        skip: number,
        limit: number
    ): Promise<[WhistleblowingReport[], number]>;
    resolve(report: WhistleblowingReport): Promise<WhistleblowingReport>;
    countByCompanyAndCategory(
        companyId: string,
        minimum: number
    ): Promise<ICompanyReportItemDTO[]>;
}

export { IWhistleblowingReportsRepository };
