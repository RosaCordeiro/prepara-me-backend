import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableForeignKey,
    TableIndex,
} from "typeorm";

export class CreateWhistleblowing1775000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "whistleblowing_categories",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                    },
                    {
                        name: "name",
                        type: "varchar",
                        length: "120",
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "20",
                        default: "'ACTIVE'",
                    },
                    {
                        name: "created_at",
                        type: "timestamptz",
                        default: "now()",
                    },
                    {
                        name: "updated_at",
                        type: "timestamptz",
                        default: "now()",
                    },
                ],
            })
        );

        await queryRunner.query(`
            ALTER TABLE whistleblowing_categories
            ADD CONSTRAINT CHK_whistleblowing_categories_status
            CHECK (status IN ('ACTIVE', 'INACTIVE'))
        `);

        await queryRunner.createTable(
            new Table({
                name: "whistleblowing_reports",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                    },
                    {
                        name: "author_id",
                        type: "uuid",
                    },
                    {
                        name: "company_id",
                        type: "uuid",
                    },
                    {
                        name: "category_id",
                        type: "uuid",
                    },
                    {
                        name: "description",
                        type: "text",
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "20",
                        default: "'OPEN'",
                    },
                    {
                        name: "created_at",
                        type: "timestamptz",
                        default: "now()",
                    },
                    {
                        name: "resolved_at",
                        type: "timestamptz",
                        isNullable: true,
                    },
                ],
            })
        );

        await queryRunner.query(`
            ALTER TABLE whistleblowing_reports
            ADD CONSTRAINT CHK_whistleblowing_reports_status
            CHECK (status IN ('OPEN', 'RESOLVED'))
        `);

        await queryRunner.query(`
            ALTER TABLE whistleblowing_reports
            ADD CONSTRAINT CHK_whistleblowing_reports_resolved_at
            CHECK (
                (status = 'OPEN' AND resolved_at IS NULL)
                OR (status = 'RESOLVED' AND resolved_at IS NOT NULL)
            )
        `);

        await queryRunner.createForeignKey(
            "whistleblowing_reports",
            new TableForeignKey({
                name: "FKWhistleblowingReportsAuthor",
                columnNames: ["author_id"],
                referencedTableName: "users",
                referencedColumnNames: ["id"],
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "whistleblowing_reports",
            new TableForeignKey({
                name: "FKWhistleblowingReportsCompany",
                columnNames: ["company_id"],
                referencedTableName: "companies",
                referencedColumnNames: ["id"],
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "whistleblowing_reports",
            new TableForeignKey({
                name: "FKWhistleblowingReportsCategory",
                columnNames: ["category_id"],
                referencedTableName: "whistleblowing_categories",
                referencedColumnNames: ["id"],
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createIndex(
            "whistleblowing_reports",
            new TableIndex({
                name: "IDX_whistleblowing_reports_author_created",
                columnNames: ["author_id", "created_at"],
            })
        );

        await queryRunner.createIndex(
            "whistleblowing_reports",
            new TableIndex({
                name: "IDX_whistleblowing_reports_company_category",
                columnNames: ["company_id", "category_id"],
            })
        );

        await queryRunner.createIndex(
            "whistleblowing_categories",
            new TableIndex({
                name: "IDX_whistleblowing_categories_status",
                columnNames: ["status"],
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("whistleblowing_reports");
        await queryRunner.dropTable("whistleblowing_categories");
    }
}
