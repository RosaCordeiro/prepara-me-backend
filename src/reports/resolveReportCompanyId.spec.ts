import { resolveReportCompanyId } from "./resolveReportCompanyId";

const mockFindById = jest.fn();

jest.mock(
    "@modules/accounts/infra/typeorm/repositories/UsersRepository",
    () => ({
        UsersRepository: jest.fn().mockImplementation(() => ({
            findById: mockFindById,
        })),
    })
);

function makeRequest(companyId?: string): any {
    return { user: { id: "user" }, query: { companyId } };
}

describe("resolveReportCompanyId", () => {
    it("keeps COMPANY_ADMIN in the own company even with another one in the query", async () => {
        mockFindById.mockResolvedValue({
            type: "COMPANY_ADMIN",
            companyId: "company-a",
        });

        await expect(
            resolveReportCompanyId(makeRequest("company-b"))
        ).resolves.toBe("company-a");
    });

    it("refuses COMPANY_ADMIN without company", async () => {
        mockFindById.mockResolvedValue({
            type: "COMPANY_ADMIN",
            companyId: null,
        });

        await expect(
            resolveReportCompanyId(makeRequest("company-b"))
        ).rejects.toMatchObject({ message: "companyId is required" });
    });

    it("lets ADMIN choose the company and requires it", async () => {
        mockFindById.mockResolvedValue({ type: "ADMIN", companyId: null });

        await expect(
            resolveReportCompanyId(makeRequest("company-b"))
        ).resolves.toBe("company-b");
        await expect(
            resolveReportCompanyId(makeRequest())
        ).rejects.toMatchObject({ message: "companyId is required" });
    });

    it.each(["USER", "SPECIALIST"])("refuses %s with 403", async (type) => {
        mockFindById.mockResolvedValue({ type, companyId: "company-a" });

        await expect(
            resolveReportCompanyId(makeRequest("company-a"))
        ).rejects.toMatchObject({ statusCode: 403 });
    });

    it("refuses an unknown user with 403", async () => {
        mockFindById.mockResolvedValue(undefined);

        await expect(
            resolveReportCompanyId(makeRequest("company-a"))
        ).rejects.toMatchObject({ statusCode: 403 });
    });
});
