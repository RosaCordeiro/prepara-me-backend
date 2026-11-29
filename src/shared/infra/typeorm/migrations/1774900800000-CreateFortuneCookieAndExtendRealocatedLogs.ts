import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableColumn,
    TableForeignKey,
    TableIndex,
    TableUnique,
} from "typeorm";

export class CreateFortuneCookieAndExtendRealocatedLogs1774900800000
    implements MigrationInterface
{
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "fortune_cookie_phrases",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                    },
                    {
                        name: "text",
                        type: "text",
                    },
                    {
                        name: "status",
                        type: "varchar",
                        length: "20",
                        default: "'ACTIVE'",
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "now()",
                    },
                    {
                        name: "updated_at",
                        type: "timestamp",
                        default: "now()",
                    },
                ],
            })
        );

        await queryRunner.query(`
            ALTER TABLE fortune_cookie_phrases
            ADD CONSTRAINT CHK_fortune_cookie_phrases_status
            CHECK (status IN ('ACTIVE', 'INACTIVE'))
        `);

        await queryRunner.createTable(
            new Table({
                name: "fortune_cookie_openings",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                    },
                    {
                        name: "userId",
                        type: "uuid",
                    },
                    {
                        name: "phraseId",
                        type: "uuid",
                    },
                    {
                        name: "opened_on",
                        type: "date",
                    },
                    {
                        name: "created_at",
                        type: "timestamp",
                        default: "now()",
                    },
                ],
                uniques: [
                    new TableUnique({
                        name: "UQ_fortune_openings_user_day",
                        columnNames: ["userId", "opened_on"],
                    }),
                ],
            })
        );

        await queryRunner.createForeignKey(
            "fortune_cookie_openings",
            new TableForeignKey({
                name: "FKFortuneCookieOpeningsUser",
                columnNames: ["userId"],
                referencedTableName: "users",
                referencedColumnNames: ["id"],
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.createForeignKey(
            "fortune_cookie_openings",
            new TableForeignKey({
                name: "FKFortuneCookieOpeningsPhrase",
                columnNames: ["phraseId"],
                referencedTableName: "fortune_cookie_phrases",
                referencedColumnNames: ["id"],
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            })
        );

        await queryRunner.addColumns("users_realocated_logs", [
            new TableColumn({
                name: "type",
                type: "varchar",
                length: "32",
                isNullable: true,
            }),
            new TableColumn({
                name: "company_name",
                type: "varchar",
                length: "120",
                isNullable: true,
            }),
            new TableColumn({
                name: "job_title",
                type: "varchar",
                length: "120",
                isNullable: true,
            }),
            new TableColumn({
                name: "sector",
                type: "varchar",
                length: "120",
                isNullable: true,
            }),
            new TableColumn({
                name: "details_omitted",
                type: "boolean",
                default: false,
                isNullable: false,
            }),
            new TableColumn({
                name: "entrepreneurship_description",
                type: "text",
                isNullable: true,
            }),
        ]);

        await queryRunner.query(`
            UPDATE users_realocated_logs
            SET type = 'EMPLOYMENT'
            WHERE type IS NULL
        `);

        await queryRunner.query(`
            ALTER TABLE users_realocated_logs
            ALTER COLUMN type SET NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE users_realocated_logs
            ALTER COLUMN type SET DEFAULT 'EMPLOYMENT'
        `);

        await queryRunner.query(`
            ALTER TABLE users_realocated_logs
            ADD CONSTRAINT CHK_users_realocated_logs_type
            CHECK (type IN ('EMPLOYMENT', 'ENTREPRENEURSHIP'))
        `);

        await queryRunner.createIndex(
            "users_realocated_logs",
            new TableIndex({
                name: "IDX_users_realocated_logs_created_at",
                columnNames: ["created_at"],
            })
        );

        await queryRunner.createIndex(
            "users_realocated_logs",
            new TableIndex({
                name: "IDX_users_realocated_logs_user_created",
                columnNames: ["userId", "created_at"],
            })
        );

        await queryRunner.createIndex(
            "users_realocated_logs",
            new TableIndex({
                name: "IDX_users_realocated_logs_type_created",
                columnNames: ["type", "created_at"],
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropIndex(
            "users_realocated_logs",
            "IDX_users_realocated_logs_type_created"
        );
        await queryRunner.dropIndex(
            "users_realocated_logs",
            "IDX_users_realocated_logs_user_created"
        );
        await queryRunner.dropIndex(
            "users_realocated_logs",
            "IDX_users_realocated_logs_created_at"
        );

        await queryRunner.query(`
            ALTER TABLE users_realocated_logs
            DROP CONSTRAINT IF EXISTS CHK_users_realocated_logs_type
        `);

        await queryRunner.dropColumn(
            "users_realocated_logs",
            "entrepreneurship_description"
        );
        await queryRunner.dropColumn("users_realocated_logs", "details_omitted");
        await queryRunner.dropColumn("users_realocated_logs", "sector");
        await queryRunner.dropColumn("users_realocated_logs", "job_title");
        await queryRunner.dropColumn("users_realocated_logs", "company_name");
        await queryRunner.dropColumn("users_realocated_logs", "type");

        await queryRunner.dropTable("fortune_cookie_openings");

        await queryRunner.query(`
            ALTER TABLE fortune_cookie_phrases
            DROP CONSTRAINT IF EXISTS CHK_fortune_cookie_phrases_status
        `);
        await queryRunner.dropTable("fortune_cookie_phrases");
    }
}
