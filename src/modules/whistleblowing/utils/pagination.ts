interface IPagination {
    page: number;
    limit: number;
    skip: number;
}

function parsePagination(query: {
    page?: unknown;
    limit?: unknown;
}): IPagination {
    const page = Math.max(1, Number(query.page) || 1);
    const rawLimit = Number(query.limit) || 20;
    const limit = Math.min(50, Math.max(1, rawLimit));

    return {
        page,
        limit,
        skip: (page - 1) * limit,
    };
}

export { IPagination, parsePagination };
