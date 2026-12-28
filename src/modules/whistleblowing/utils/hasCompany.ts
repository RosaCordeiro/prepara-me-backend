function hasCompany(companyId: string | null | undefined): boolean {
    return Boolean(companyId && companyId !== "null");
}

export { hasCompany };
