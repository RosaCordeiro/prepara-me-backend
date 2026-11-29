import { UserReturnEventTypeEnum } from "../enums/UserReturnEventTypeEnum";

interface ICreateUserRealocatedLogDTO {
    id?: string;
    userId: string;
    type?: UserReturnEventTypeEnum;
    company_name?: string;
    job_title?: string;
    sector?: string;
    details_omitted?: boolean;
    entrepreneurship_description?: string;
}

export { ICreateUserRealocatedLogDTO };
