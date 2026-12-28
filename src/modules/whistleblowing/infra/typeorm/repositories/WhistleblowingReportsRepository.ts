import { getRepository, Repository } from "typeorm";

import { ICompanyReportItemDTO } from "@modules/whistleblowing/dtos/ICompanyReportItemDTO";
import { ICreateWhistleblowingReportDTO } from "@modules/whistleblowing/dtos/ICreateWhistleblowingReportDTO";
import { WhistleblowingReportStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingReportStatusEnum";
import { IWhistleblowingReportsRepository } from "@modules/whistleblowing/repositories/IWhistleblowingReportsRepository";
import { WhistleblowingReport } from "../entities/WhistleblowingReport";

class WhistleblowingReportsRepository
    implements IWhistleblowingReportsRepository
{
    private repository: Repository<WhistleblowingReport>;

    constructor() {
        this.repository = getRepository(WhistleblowingReport);
    }

    async create(
        data: ICreateWhistleblowingReportDTO
    ): Promise<WhistleblowingReport> {
        const report = this.repository.create({
            author_id: data.author_id,
            company_id: data.company_id,
            category_id: data.category_id,
            description: data.description,
            status: WhistleblowingReportStatusEnum.OPEN,
            resolved_at: null,
        });

        return this.repository.save(report);
    }

    async findById(id: string): Promise<WhistleblowingReport | undefined> {
        return this.repository.findOne(id, {
            relations: ["author", "company", "category"],
        });
    }

    async findByAuthorPaginated(
        authorId: string,
        skip: number,
        limit: number
    ): Promise<[WhistleblowingReport[], number]> {
        return this.repository.findAndCount({
            where: { author_id: authorId },
            relations: ["category"],
            order: { created_at: "DESC" },
            skip,
            take: limit,
        });
    }

    async findAllPaginated(
        skip: number,
        limit: number
    ): Promise<[WhistleblowingReport[], number]> {
        return this.repository.findAndCount({
            relations: ["author", "company", "category"],
            order: { created_at: "DESC" },
            skip,
            take: limit,
        });
    }

    async resolve(
        report: WhistleblowingReport
    ): Promise<WhistleblowingReport> {
        report.status = WhistleblowingReportStatusEnum.RESOLVED;
        report.resolved_at = new Date();
        return this.repository.save(report);
    }

    async countByCompanyAndCategory(
        companyId: string,
        minimum: number
    ): Promise<ICompanyReportItemDTO[]> {
        const rows = await this.repository
            .createQueryBuilder("report")
            .innerJoin("report.category", "category")
            .select("category.id", "categoryId")
            .addSelect("category.name", "categoryName")
            .addSelect("COUNT(*)", "total")
            .addSelect(
                `SUM(CASE WHEN report.status = :resolved THEN 1 ELSE 0 END)`,
                "resolved"
            )
            .addSelect(
                `SUM(CASE WHEN report.status = :open THEN 1 ELSE 0 END)`,
                "open"
            )
            .where("report.company_id = :companyId", { companyId })
            .setParameter("resolved", WhistleblowingReportStatusEnum.RESOLVED)
            .setParameter("open", WhistleblowingReportStatusEnum.OPEN)
            .groupBy("category.id")
            .addGroupBy("category.name")
            .having("COUNT(*) >= :minimum", { minimum })
            .orderBy("category.name", "ASC")
            .getRawMany();

        return rows.map((row) => ({
            categoryId: row.categoryId,
            categoryName: row.categoryName,
            total: Number(row.total),
            resolved: Number(row.resolved),
            open: Number(row.open),
        }));
    }
}

export { WhistleblowingReportsRepository };
