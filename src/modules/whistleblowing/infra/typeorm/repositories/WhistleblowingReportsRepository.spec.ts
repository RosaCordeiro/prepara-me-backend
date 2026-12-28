import "reflect-metadata";

import { Connection, createConnection, getConnectionOptions } from "typeorm";
import { v4 as uuidV4 } from "uuid";

import { WhistleblowingReportsRepository } from "./WhistleblowingReportsRepository";

/*
 * Exercita o SQL real (HAVING e WHERE) em um schema temporario do Postgres
 * local. As tabelas do schema public nao sao lidas nem alteradas.
 */
const SCHEMA = `whistleblowing_spec_${process.pid}`;
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

const COMPANY_A = uuidV4();
const COMPANY_B = uuidV4();
const AUTHOR_1 = uuidV4();
const AUTHOR_2 = uuidV4();
const CATEGORY_FIVE = uuidV4();
const CATEGORY_FOUR = uuidV4();
const CATEGORY_SPLIT = uuidV4();
const CATEGORY_ONLY_B = uuidV4();

describe("WhistleblowingReportsRepository", () => {
    let connection: Connection;
    let repository: WhistleblowingReportsRepository;

    async function insertReports(
        amount: number,
        companyId: string,
        categoryId: string,
        { authorId = AUTHOR_1, resolved = 0 } = {}
    ) {
        for (let index = 0; index < amount; index += 1) {
            const isResolved = index < resolved;

            await connection.query(
                `INSERT INTO "${SCHEMA}".whistleblowing_reports
                    (id, author_id, company_id, category_id, description, status, resolved_at)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [
                    uuidV4(),
                    authorId,
                    companyId,
                    categoryId,
                    "Relato sigiloso",
                    isResolved ? "RESOLVED" : "OPEN",
                    isResolved ? new Date() : null,
                ]
            );
        }
    }

    beforeAll(async () => {
        const options: any = await getConnectionOptions();

        if (!LOCAL_HOSTS.includes(options.host)) {
            throw new Error("Este teste so roda contra um Postgres local");
        }

        connection = await createConnection({
            ...options,
            schema: SCHEMA,
            synchronize: false,
            migrationsRun: false,
            logging: false,
        });

        await connection.query(`CREATE SCHEMA "${SCHEMA}"`);

        for (const table of [
            "whistleblowing_categories",
            "whistleblowing_reports",
        ]) {
            await connection.query(
                `CREATE TABLE "${SCHEMA}".${table} (LIKE public.${table} INCLUDING ALL)`
            );
        }

        for (const [id, name] of [
            [CATEGORY_FIVE, "A - cinco"],
            [CATEGORY_FOUR, "B - quatro"],
            [CATEGORY_SPLIT, "C - dividida"],
            [CATEGORY_ONLY_B, "D - so empresa B"],
        ]) {
            await connection.query(
                `INSERT INTO "${SCHEMA}".whistleblowing_categories (id, name) VALUES ($1, $2)`,
                [id, name]
            );
        }

        await insertReports(5, COMPANY_A, CATEGORY_FIVE, { resolved: 2 });
        await insertReports(4, COMPANY_A, CATEGORY_FOUR);
        // 3 + 4 = 7: so apareceria se as empresas fossem somadas.
        await insertReports(3, COMPANY_A, CATEGORY_SPLIT);
        await insertReports(4, COMPANY_B, CATEGORY_SPLIT, {
            authorId: AUTHOR_2,
        });
        await insertReports(6, COMPANY_B, CATEGORY_ONLY_B, {
            authorId: AUTHOR_2,
        });

        repository = new WhistleblowingReportsRepository();
    }, 60000);

    afterAll(async () => {
        if (connection?.isConnected) {
            await connection.query(`DROP SCHEMA IF EXISTS "${SCHEMA}" CASCADE`);
            await connection.close();
        }
    });

    it("shows only categories with at least 5 reports of the company", async () => {
        const items = await repository.countByCompanyAndCategory(COMPANY_A, 5);

        expect(items).toEqual([
            {
                categoryId: CATEGORY_FIVE,
                categoryName: "A - cinco",
                total: 5,
                resolved: 2,
                open: 3,
            },
        ]);
    });

    it("hides a category with 4 reports", async () => {
        const items = await repository.countByCompanyAndCategory(COMPANY_A, 5);

        expect(items.map((item) => item.categoryId)).not.toContain(
            CATEGORY_FOUR
        );
    });

    it("does not add reports of another company to reach the minimum", async () => {
        const fromA = await repository.countByCompanyAndCategory(COMPANY_A, 5);
        const fromB = await repository.countByCompanyAndCategory(COMPANY_B, 5);

        expect(fromA.map((item) => item.categoryId)).toEqual([CATEGORY_FIVE]);
        expect(fromB.map((item) => item.categoryId)).toEqual([CATEGORY_ONLY_B]);
    });

    it("returns only totals, with no description or author", async () => {
        const [item] = await repository.countByCompanyAndCategory(COMPANY_A, 5);

        expect(Object.keys(item).sort()).toEqual([
            "categoryId",
            "categoryName",
            "open",
            "resolved",
            "total",
        ]);
    });

    it("lists only the reports of the author", async () => {
        const [reports, total] = await repository.findByAuthorPaginated(
            AUTHOR_1,
            0,
            50
        );

        expect(total).toBe(12);
        expect(reports).toHaveLength(12);
        expect(new Set(reports.map((report) => report.author_id))).toEqual(
            new Set([AUTHOR_1])
        );
    });
});
