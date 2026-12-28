import { SelectQueryBuilder } from "typeorm";

type ListFilter = string | string[];

/** `["A","B"]` vira lista. Texto simples continua texto, para quem já usa a rota assim. */
function parseListFilter(value: unknown): ListFilter | undefined {
    let parsed = value;

    if (typeof value === "string" && value.trim().startsWith("[")) {
        try {
            parsed = JSON.parse(value);
        } catch {
            parsed = value;
        }
    }

    if (Array.isArray(parsed)) {
        const items = parsed
            .filter((item) => item !== null && item !== undefined && item !== "")
            .map(String);

        return items.length > 0 ? items : undefined;
    }

    return typeof parsed === "string" && parsed !== "" ? parsed : undefined;
}

function andWhereIn<T>(
    query: SelectQueryBuilder<T>,
    column: string,
    param: string,
    values: string[]
): void {
    query.andWhere(`${column} IN (:...${param})`, { [param]: values });
}

/** Cidade e estado podem estar gravados como texto ou como `{"label":"X","value":"X"}`. */
function andWherePlaceIn<T>(
    query: SelectQueryBuilder<T>,
    column: string,
    param: string,
    values: string[]
): void {
    query.andWhere(
        `(${column} IN (:...${param}) OR substring(${column} from '"value" *: *"([^"]*)"') IN (:...${param}))`,
        { [param]: values }
    );
}

export { ListFilter, parseListFilter, andWhereIn, andWherePlaceIn };
