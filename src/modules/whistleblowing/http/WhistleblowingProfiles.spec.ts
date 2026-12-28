import "reflect-metadata";
import "express-async-errors";

import auth from "@config/auth";
import express from "express";
import { sign } from "jsonwebtoken";
import request from "supertest";
import { container } from "tsyringe";

import errorReturn from "@shared/infra/http/middlewares/errorReturn";
import { whistleblowingRoutes } from "@shared/infra/http/routes/whistleblowing.routes";

const mockFindById = jest.fn();

jest.mock(
    "@modules/accounts/infra/typeorm/repositories/UsersRepository",
    () => ({
        UsersRepository: jest.fn().mockImplementation(() => ({
            findById: mockFindById,
        })),
    })
);

const REPORT_ID = "11111111-1111-4111-8111-111111111111";
const COMPANY_ID = "33333333-3333-4333-8333-333333333333";
const SECRET_TEXT = "Relato sigiloso";

const users = {
    author: { id: "author", type: "USER", companyId: COMPANY_ID },
    otherUser: { id: "otherUser", type: "USER", companyId: COMPANY_ID },
    rh: { id: "rh", type: "COMPANY_ADMIN", companyId: COMPANY_ID },
    admin: { id: "admin", type: "ADMIN", companyId: null },
    specialist: { id: "specialist", type: "SPECIALIST", companyId: null },
};

type Profile = keyof typeof users;

const reportsRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findByAuthorPaginated: jest.fn(),
    findAllPaginated: jest.fn(),
    resolve: jest.fn(),
    countByCompanyAndCategory: jest.fn(),
};

const categoriesRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findActive: jest.fn(),
};

const app = express();
app.use(express.json());
app.use("/whistleblowing", whistleblowingRoutes);
app.use(errorReturn);

function call(method: "get" | "post" | "put" | "patch", path: string, profile: Profile) {
    const token = sign({}, auth.secret_token, {
        subject: users[profile].id,
        expiresIn: "1m",
    });

    return request(app)
        [method](`/whistleblowing${path}`)
        .set("Authorization", `Bearer ${token}`)
        .send({});
}

describe("Whistleblowing access by profile", () => {
    beforeAll(() => {
        container.registerInstance("UsersRepository", {
            findById: mockFindById,
        });
        container.registerInstance(
            "WhistleblowingReportsRepository",
            reportsRepository
        );
        container.registerInstance(
            "WhistleblowingCategoriesRepository",
            categoriesRepository
        );
    });

    beforeEach(() => {
        mockFindById.mockImplementation(async (id: string) => users[id]);
        reportsRepository.findById.mockResolvedValue({
            id: REPORT_ID,
            author_id: "author",
            company_id: COMPANY_ID,
            category_id: "category",
            description: SECRET_TEXT,
            status: "OPEN",
            created_at: new Date(),
            resolved_at: null,
            author: { id: "author", name: "Autora" },
            company: { id: COMPANY_ID, name: "Empresa" },
            category: { id: "category", name: "Assédio" },
        });
        reportsRepository.countByCompanyAndCategory.mockResolvedValue([]);
    });

    const adminRoutes: ["get" | "post" | "put" | "patch", string][] = [
        ["get", "/admin/categories"],
        ["get", `/admin/categories/${REPORT_ID}`],
        ["post", "/admin/categories"],
        ["put", `/admin/categories/${REPORT_ID}`],
        ["patch", `/admin/categories/${REPORT_ID}/status`],
        ["get", "/admin/reports"],
        ["get", `/admin/reports/${REPORT_ID}`],
    ];

    describe.each(["author", "rh", "specialist"] as Profile[])(
        "%s on admin routes",
        (profile) => {
            it.each(adminRoutes)("refuses %s %s", async (method, path) => {
                const response = await call(method, path, profile);

                expect(response.status).toBe(400);
                expect(response.body).toEqual({ message: "User is not admin" });
            });
        }
    );

    const userRoutes: ["get" | "post" | "put" | "patch", string][] = [
        ["get", "/categories"],
        ["get", "/reports/mine"],
        ["get", `/reports/mine/${REPORT_ID}`],
        ["post", "/reports"],
        ["put", `/reports/mine/${REPORT_ID}/resolve`],
    ];

    describe.each(["rh", "admin", "specialist"] as Profile[])(
        "%s on user routes",
        (profile) => {
            it.each(userRoutes)("refuses %s %s", async (method, path) => {
                const response = await call(method, path, profile);

                expect(response.status).toBe(403);
                expect(response.body).toEqual({
                    message: "User is not allowed",
                });
                expect(reportsRepository.create).not.toHaveBeenCalled();
                expect(reportsRepository.resolve).not.toHaveBeenCalled();
            });
        }
    );

    it.each(["author", "admin", "specialist"] as Profile[])(
        "refuses the company totals to %s",
        async (profile) => {
            const response = await call("get", "/report", profile);

            expect(response.status).toBe(403);
            expect(
                reportsRepository.countByCompanyAndCategory
            ).not.toHaveBeenCalled();
        }
    );

    it("gives RH the totals of the company from its login, ignoring the query", async () => {
        const response = await call(
            "get",
            "/report?companyId=another-company",
            "rh"
        );

        expect(response.status).toBe(200);
        expect(
            reportsRepository.countByCompanyAndCategory
        ).toHaveBeenCalledWith(COMPANY_ID, 5);
    });

    it("lets the author read the own report", async () => {
        const response = await call(
            "get",
            `/reports/mine/${REPORT_ID}`,
            "author"
        );

        expect(response.status).toBe(200);
        expect(response.body.description).toBe(SECRET_TEXT);
    });

    it("answers 404 to another USER on read and resolve", async () => {
        const read = await call(
            "get",
            `/reports/mine/${REPORT_ID}`,
            "otherUser"
        );
        const resolve = await call(
            "put",
            `/reports/mine/${REPORT_ID}/resolve`,
            "otherUser"
        );

        expect(read.status).toBe(404);
        expect(resolve.status).toBe(404);
        expect(read.text).not.toContain(SECRET_TEXT);
        expect(reportsRepository.resolve).not.toHaveBeenCalled();
    });

    it("shows the author to ADMIN", async () => {
        const response = await call(
            "get",
            `/admin/reports/${REPORT_ID}`,
            "admin"
        );

        expect(response.status).toBe(200);
        expect(response.body.author).toEqual({ id: "author", name: "Autora" });
    });
});
