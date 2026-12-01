import { IDateProvider } from "@shared/container/providers/DateProvider/IDateProvider";
import { inject, injectable } from "tsyringe";
import { UsersReports } from "../entities/UsersReport";
import { GeradorExcelTools } from "@utils/excel/excelConversor";

@injectable()
class UsersReportUseCase {
    constructor(
        @inject("DayjsDateProvider")
        private dateProvider: IDateProvider
    ) {}

    private mapReturnEventType(type?: string): string {
        if (type === "EMPLOYMENT") {
            return "Emprego / Me recoloquei";
        }
        if (type === "ENTREPRENEURSHIP") {
            return "Empreendimento";
        }
        return type || "";
    }

    async execute() {
        const usersReport = new UsersReports();
        const geradorExcelTools = new GeradorExcelTools();

        const result = await usersReport.report();
        const headers = [
            "Empresa",
            "Nome",
            "Entrada no prepara.me",
            "Mês de entrada no prepara.me",
            "Data de recolocação",
            "Mês de recolocação",
            "Tipo de retorno",
            "Empresa (retorno)",
            "Cargo (retorno)",
            "Setor (retorno)",
            "Detalhes omitidos",
            "Descrição empreendimento",
            "Empresa [Manual]",
            "Tempo de recolocação em dias",
            "Respondeu pesquisa de desligamento",
            "Acolhimento",
            "Mentorias individuais",
            "Mentorias coletivas",
            "Mentorias individuais realizadas",
            "Papo Indicações",
            'Quantidade de mentorias "Papo Indicações" realizadas',
        ];

        let data = [];
        for (let item of result) {
            const individual = item.individual_mentoring || 0;
            const collective = item.collective_mentoring || 0;
            data.push({
                company: item.company,
                name: item.name,
                entry_date: this.dateProvider.formatDateTime(
                    item.entry_date,
                    "DD/MM/YYYY"
                ),
                entry_month: item.entry_month,
                realocation_date: item.realocation_date
                    ? this.dateProvider.formatDateTime(
                          item.realocation_date,
                          "DD/MM/YYYY"
                      )
                    : "",
                realocation_month: item.realocation_month || "",
                return_event_type: this.mapReturnEventType(
                    item.return_event_type
                ),
                return_company_name: item.return_company_name || "",
                return_job_title: item.return_job_title || "",
                return_sector: item.return_sector || "",
                return_details_omitted: item.return_details_omitted
                    ? "Sim"
                    : item.return_event_type
                    ? "Não"
                    : "",
                return_entrepreneurship_description:
                    item.return_entrepreneurship_description || "",
                manual_company: item.manual_company || "",
                realocation_time:
                    item.realocation_time != null
                        ? String(item.realocation_time)
                        : "",
                surveyAnswered: item.surveyAnswered ? "Sim" : "Não",
                reception: item.accepted ? "Sim" : "Não",
                individual_mentoring: individual,
                collective_mentoring: collective,
                individual_mentoring_realized:
                    item.individual_mentoring_realized,
                has_outplacement_mentoring: item.has_outplacement_mentoring
                    ? "Sim"
                    : "Não",
                outplacement_mentoring_realized:
                    item.outplacement_mentoring_realized || 0,
            });
        }
        const excel = await geradorExcelTools.geradorExcel(
            headers,
            data,
            "usuarios"
        );

        return excel;
    }
}

export { UsersReportUseCase };
