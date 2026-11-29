import { UserRealocatedEnum } from "@modules/accounts/enums/UserRealocatedEnum";
import { UserReturnEventTypeEnum } from "@modules/accounts/enums/UserReturnEventTypeEnum";
import { IUsersRealocatedLogRepository } from "@modules/accounts/repositories/IUsersRealocatedLogRepository";
import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { ICompanyEmployeesRepository } from "@modules/company/repositories/ICompanyEmployeesRepository";
import { AppError } from "@shared/errors/AppError";
import { inject, injectable } from "tsyringe";

@injectable()
class RealocateCompanyEmployeeUseCase {
    constructor(
        @inject("CompanyEmployeesRepository")
        private companyEmployeesRepository: ICompanyEmployeesRepository,
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("UsersRealocatedLogRepository")
        private usersRealocatedLogRepository: IUsersRealocatedLogRepository
    ) {}

    async execute(id: string, manualCompany: string): Promise<boolean> {
        if (!id) {
            throw new AppError("Id is required!");
        }

        if (!manualCompany) {
            throw new AppError("Manual company is required!");
        }

        try {
            await this.companyEmployeesRepository.realocate(id, manualCompany);
            const companyEmployee =
                await this.companyEmployeesRepository.findById(id);

            if (!companyEmployee) {
                throw new AppError("Company employee not found!");
            }

            await this.usersRealocatedLogRepository.create({
                userId: companyEmployee.user.id,
                type: UserReturnEventTypeEnum.EMPLOYMENT,
                details_omitted: false,
                company_name: manualCompany,
            });

            await this.usersRepository.create({
                ...companyEmployee.user,
                realocated: UserRealocatedEnum.REALOCATED,
            });

            return true;
        } catch (error) {
            throw new Error(error);
        }
    }
}

export { RealocateCompanyEmployeeUseCase };
