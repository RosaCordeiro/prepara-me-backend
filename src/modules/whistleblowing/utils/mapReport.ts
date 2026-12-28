import { WhistleblowingReport } from "../infra/typeorm/entities/WhistleblowingReport";

function mapUserReport(report: WhistleblowingReport) {
    return {
        id: report.id,
        categoryId: report.category_id,
        categoryName: report.category?.name || null,
        description: report.description,
        status: report.status,
        createdAt: report.created_at,
        resolvedAt: report.resolved_at,
    };
}

function mapAdminReport(report: WhistleblowingReport) {
    return {
        id: report.id,
        author: {
            id: report.author?.id || report.author_id,
            name: report.author?.name || null,
        },
        company: {
            id: report.company?.id || report.company_id,
            name: report.company?.name || null,
        },
        category: {
            id: report.category?.id || report.category_id,
            name: report.category?.name || null,
        },
        description: report.description,
        status: report.status,
        createdAt: report.created_at,
        resolvedAt: report.resolved_at,
    };
}

export { mapAdminReport, mapUserReport };
