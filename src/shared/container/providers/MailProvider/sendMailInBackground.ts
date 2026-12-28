import { IMailProvider } from "./IMailProvider";

// Sem o catch, uma falha do SMTP vira rejeicao nao tratada e encerra a API.
function sendMailInBackground(
    mailProvider: IMailProvider,
    to: string,
    subject: string,
    variables: any,
    path: string
): void {
    mailProvider.sendMail(to, subject, variables, path).catch((error) => {
        console.error(`Falha ao enviar e-mail "${subject}":`, error?.message);
    });
}

export { sendMailInBackground };
