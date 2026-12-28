import axios from "axios";

const API = process.env.CONTRACT_API_URL || "http://127.0.0.1:3334";

async function statusOf(
    path: string,
    token?: string
): Promise<{ status: number; message?: string }> {
    try {
        const response = await axios.get(`${API}${path}`, {
            headers: token ? { authorization: `Bearer ${token}` } : undefined,
            validateStatus: () => true,
        });

        return {
            status: response.status,
            message: response.data && response.data.message,
        };
    } catch (error) {
        throw new Error(
            `API de contrato indisponivel em ${API}: ${(error as Error).message}`
        );
    }
}

describe("Whistleblowing auth contract", () => {
    it("returns 401 when the channel route has no token", async () => {
        const result = await statusOf("/whistleblowing/categories");

        expect(result.status).toBe(401);
        expect(result.message).toBe("Token Missing");
    });

    it("returns 401 when the channel route has a fake token", async () => {
        const result = await statusOf(
            "/whistleblowing/categories",
            "token-falso"
        );

        expect(result.status).toBe(401);
        expect(result.message).toBe("Invalid token");
    });

    it("returns 401 when the company report has no token", async () => {
        const result = await statusOf("/whistleblowing/report");

        expect(result.status).toBe(401);
    });

    it("returns 401 when the admin reports route has a fake token", async () => {
        const result = await statusOf(
            "/whistleblowing/admin/reports",
            "token-falso"
        );

        expect(result.status).toBe(401);
        expect(result.message).toBe("Invalid token");
    });

    it("returns 401 when the imported RH report routes have no token or a fake token", async () => {
        const evaluationNoToken = await statusOf("/reports/exEmployeeEvaluation");
        const timelineFake = await statusOf(
            "/reports/realocationTimeline",
            "token-falso"
        );

        expect(evaluationNoToken.status).toBe(401);
        expect(timelineFake.status).toBe(401);
        expect(timelineFake.message).toBe("Invalid token");
    });
});
