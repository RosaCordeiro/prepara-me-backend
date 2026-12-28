import { User } from "@modules/accounts/infra/typeorm/entities/User";
import { IUsersRepository } from "@modules/accounts/repositories/IUsersRepository";
import { ICompaniesRepository } from "@modules/company/repositories/ICompaniesRepository";
import { ICompanyEmployeesRepository } from "@modules/company/repositories/ICompanyEmployeesRepository";
import { IMailProvider } from "@shared/container/providers/MailProvider/IMailProvider";
import { AppError } from "@shared/errors/AppError";
import { inject, injectable } from "tsyringe";
import { resolve } from "path";

const MAX_QUESTION_LENGTH = 1000;
const RECIPIENTS = ["lucy@prepara.me", "andrea@prepara.me"];

interface IRequest {
    user_id: string;
    laborRiskAlert: User["laborRiskAlert"];
    question?: string;
}

@injectable()
class UpdateUserLaborRiskAlertUseCase {
    constructor(
        @inject("UsersRepository")
        private usersRepository: IUsersRepository,
        @inject("SESMailProvider")
        private mailProvider: IMailProvider,
        @inject("CompaniesRepository")
        private companiesRepository: ICompaniesRepository,
        @inject("CompanyEmployeesRepository")
        private companyEmployeesRepository: ICompanyEmployeesRepository
    ) {}

    async execute({
        user_id,
        laborRiskAlert,
        question,
    }: IRequest): Promise<User> {
        const text = typeof question === "string" ? question.trim() : "";

        if (text.length > MAX_QUESTION_LENGTH) {
            throw new AppError(
                `A dúvida pode ter até ${MAX_QUESTION_LENGTH} caracteres.`
            );
        }

        const user = await this.usersRepository.findById(user_id);

        const company = user.companyId
            ? await this.companiesRepository.findById(user.companyId)
            : undefined;
        const [employee] = await this.companyEmployeesRepository.find({
            userId: user.id,
        });

        const templatePath = resolve(
            __dirname,
            "..",
            "..",
            "views",
            "emails",
            "helpPendings.hbs"
        );

        const variables = {
            name: user.name,
            company: company?.name,
            email: user.email,
            phone: employee?.phone,
            question: text,
        };

        // O texto nao fica gravado: so marca o pedido depois que o e-mail saiu.
        let delivered = 0;

        for (const email of RECIPIENTS) {
            try {
                await this.mailProvider.sendMail(
                    email,
                    "PRECISO DE AJUDA COM PENDÊNCIA TRABALHISTA",
                    variables,
                    templatePath
                );
                delivered += 1;
            } catch (error) {
                console.error("Falha no aviso de rescisao:", error.message);
            }
        }

        if (delivered === 0) {
            throw new AppError(
                "Não foi possível enviar seu pedido agora. Tente de novo em alguns minutos.",
                503
            );
        }

        user.laborRiskAlert = laborRiskAlert;

        return this.usersRepository.create(user);
    }
}
export { UpdateUserLaborRiskAlertUseCase };

