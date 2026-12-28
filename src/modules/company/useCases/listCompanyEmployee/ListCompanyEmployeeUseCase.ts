import { ICompanyEmployeesRepository } from "@modules/company/repositories/ICompanyEmployeesRepository";
import { ListFilter } from "@utils/listFilter";
import { inject, injectable } from "tsyringe";

type ListCompanyEmployeeInput = {
    name?: string;
    documentId?: string;
    userId?: string;
    notUserId?: string;
    phone?: string;
    email?: string;
    companyId?: string;
    id?: string;
    department?: ListFilter;
    unity?: ListFilter;
    dismissalType?: ListFilter;
    companyName?: string;
    openToWork?: boolean | string;
    segmentId?: ListFilter;
    subsegmentId?: ListFilter;
    position?: ListFilter;
    city?: ListFilter;
    state?: ListFilter;
    excludeCompanyId?: string;
};

@injectable()
class ListCompanyEmployeeUseCase {
    constructor(
        @inject("CompanyEmployeesRepository")
        private companyEmployeesRepository: ICompanyEmployeesRepository
    ) {}

    async execute({
        name,
        documentId,
        userId,
        notUserId,
        phone,
        email,
        companyId,
        id,
        department,
        unity,
        dismissalType,
        companyName,
        openToWork,
        segmentId,
        subsegmentId,
        position,
        city,
        state,
        excludeCompanyId,
    }: ListCompanyEmployeeInput) {
        const companyEmployees = await this.companyEmployeesRepository.find({
            name,
            documentId,
            userId,
            notUserId,
            phone,
            email,
            companyId,
            id,
            department,
            unity,
            dismissalType: dismissalType as any,
            companyName,
            openToWork: openToWork === true || openToWork === "true",
            segmentId,
            subsegmentId,
            position,
            city,
            state,
            excludeCompanyId,
        });

        return companyEmployees;
    }
}
export { ListCompanyEmployeeUseCase };
