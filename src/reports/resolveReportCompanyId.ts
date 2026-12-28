import { UsersRepository } from "@modules/accounts/infra/typeorm/repositories/UsersRepository";
import { UserTypeEnum } from "@modules/accounts/enums/UserTypeEnum";
import { AppError } from "@shared/errors/AppError";
import { Request } from "express";

async function resolveReportCompanyId(request: Request): Promise<string> {
    const usersRepository = new UsersRepository();
    const user = await usersRepository.findById(request.user.id);

    if (!user) {
        throw new AppError("User is not allowed", 403);
    }

    if (user.type === UserTypeEnum.COMPANY_ADMIN) {
        if (!user.companyId) {
            throw new AppError("companyId is required");
        }

        return user.companyId;
    }

    if (user.type === UserTypeEnum.ADMIN) {
        const companyId = request.query.companyId;

        if (!companyId) {
            throw new AppError("companyId is required");
        }

        return String(companyId);
    }

    throw new AppError("User is not allowed", 403);
}

export { resolveReportCompanyId };
