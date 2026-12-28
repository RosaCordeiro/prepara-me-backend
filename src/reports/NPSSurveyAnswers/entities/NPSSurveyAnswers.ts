import { CompanyEmployee } from "@modules/company/infra/typeorm/entities/CompanyEmployee";
import { formatDate, formatDateTimeToISO } from "@utils/formatDate";
import { andWhereIn, andWherePlaceIn } from "@utils/listFilter";
import { getRepository, Repository } from "typeorm";

class NPSSurveyAnswers {
    private repository: Repository<CompanyEmployee>;

    constructor() {
        this.repository = getRepository(CompanyEmployee);
    }

    async report(
        companyId: any,
        area: string[],
        role: string[],
        period: Date[][],
        unity: string[],
        dismissalType: string[] = [],
        gender: string[] = [],
        etnia: string[] = [],
        pcd: string[] = [],
        city: string[] = [],
        state: string[] = [],
        periodStart?: string,
        periodEnd?: string
    ) {

        console.log("Company ID:", companyId);

        const NPSSurveyAnswers = this.repository
            .createQueryBuilder("ce")
            .leftJoinAndSelect("ce.user", "u")
            .where("ce.companyId = :companyId", {
                companyId: companyId,
            });


        if (area.length > 0) {
            andWhereIn(NPSSurveyAnswers, "ce.department", "areas", area);
        }

        if (role.length > 0) {
            andWhereIn(NPSSurveyAnswers, "ce.position", "roles", role);
        }

        if (periodStart || periodEnd) {
            const start = periodStart
                ? `${periodStart} 00:00:00`
                : "1900-01-01 00:00:00";
            const end = periodEnd
                ? `${periodEnd} 23:59:59`
                : "2999-12-31 23:59:59";
            NPSSurveyAnswers.andWhere(
                "ce.entryDate BETWEEN :start AND :end",
                { start, end }
            );
        } else if (period.length > 0) {
            NPSSurveyAnswers.andWhere(`(${period
                .map(
                    (p) =>
                        `(ce.entryDate BETWEEN ${formatDateTimeToISO(
                            p[0]
                        )} AND ${formatDateTimeToISO(p[1])})`
                )
                .join(" OR ")}
            )`);
        }

        if (unity.length > 0) {
            andWhereIn(NPSSurveyAnswers, "ce.unity", "unities", unity);
        }

        if (dismissalType.length > 0) {
            andWhereIn(NPSSurveyAnswers, "ce.dismissalType", "dismissalTypes", dismissalType);
        }

        if (gender.length > 0) {
            andWhereIn(NPSSurveyAnswers, "ce.gender", "genders", gender);
        }

        if (etnia.length > 0) {
            andWhereIn(NPSSurveyAnswers, "ce.etnia", "etnias", etnia);
        }

        if (pcd.length > 0) {
            const pcdBooleans = pcd.map((p) => p === "Sim" ? "true" : "false");
            NPSSurveyAnswers.andWhere(
                `ce.pcd IN (${pcdBooleans.join(",")})`
            );
        }

        if (city.length > 0) {
            andWherePlaceIn(NPSSurveyAnswers, "ce.city", "cities", city);
        }

        if (state.length > 0) {
            andWherePlaceIn(NPSSurveyAnswers, "ce.state", "states", state);
        }

        const companyUsers = await NPSSurveyAnswers.getMany();

        return companyUsers;
    }



























    async reportAllusers() {
        return await this.repository.query(`
        select * from users where "surveyAnswered" is true 
    `);
    }

    async reportAllUsersB2b() {
        return await this.repository.query(`
            select * from users where "surveyAnswered" is true and "companyId" is not null
        `);
    }

    async reportAllUsersB2c() {
        return await this.repository.query(`
        select *from users where "surveyAnswered" is true and "companyId" is null
        `);
    }
}

export { NPSSurveyAnswers };
