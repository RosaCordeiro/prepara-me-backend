import "reflect-metadata";
import fs from "fs";
import os from "os";
import path from "path";

import { SESMailProvider } from "./SESMailProvider";

const mockSendMail = jest.fn();

jest.mock("nodemailer", () => ({
    createTransport: () => ({
        sendMail: (message: unknown) => mockSendMail(message),
        close: jest.fn(),
    }),
}));

const LINK = "https://app.test/#/password/reset/token-secreto";
const RECIPIENT = "pessoa@test.com";

describe("SES Mail Provider", () => {
    const sendEmails = process.env.SEND_EMAILS;
    let directory: string;

    beforeEach(() => {
        process.env.SEND_EMAILS = "true";
        directory = fs.mkdtempSync(path.join(os.tmpdir(), "mail-"));
        mockSendMail.mockReset();
        mockSendMail.mockResolvedValue({
            messageId: "id-1",
            envelope: { to: [RECIPIENT] },
        });
    });

    afterEach(() => {
        fs.rmSync(directory, { recursive: true, force: true });

        if (sendEmails === undefined) {
            delete process.env.SEND_EMAILS;
        } else {
            process.env.SEND_EMAILS = sendEmails;
        }
    });

    it("should send the link without writing the message to the log", async () => {
        const template = path.join(directory, "template.hbs");
        fs.writeFileSync(template, "<a href='{{{link}}}'>Redefinir</a>");
        const spy = jest.spyOn(console, "log").mockImplementation();

        await new SESMailProvider().sendMail(
            RECIPIENT,
            "Recuperação de senha",
            { link: LINK },
            template
        );

        const logged = JSON.stringify(spy.mock.calls);
        spy.mockRestore();

        expect(mockSendMail.mock.calls[0][0].to).toBe(RECIPIENT);
        expect(mockSendMail.mock.calls[0][0].html).toContain(LINK);
        expect(logged).toContain("id-1");
        expect(logged).not.toContain("token-secreto");
        expect(logged).not.toContain(RECIPIENT);
    });
});
