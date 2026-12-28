import { UsersRepository } from "@modules/accounts/infra/typeorm/repositories/UsersRepository";
import { UserTypeEnum } from "@modules/accounts/enums/UserTypeEnum";
import { NextFunction, Request, Response } from "express";

import { AppError } from "@shared/errors/AppError";

export async function ensureCompanyAdmin(
    request: Request,
    response: Response,
    next: NextFunction
) {
    const { id } = request.user;

    const usersRepository = new UsersRepository();

    const user = await usersRepository.findById(id);

    if (!user || user.type !== UserTypeEnum.COMPANY_ADMIN) {
        throw new AppError("User is not allowed", 403);
    }

    return next();
}
