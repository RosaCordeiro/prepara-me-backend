import { sendMailInBackground } from "./sendMailInBackground";

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe("send mail in background", () => {
    const sendMail = jest.fn();
    let log: jest.SpyInstance;

    beforeEach(() => {
        sendMail.mockReset();
        log = jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => log.mockRestore());

    it("should hand the message to the provider", async () => {
        sendMail.mockResolvedValue(undefined);

        sendMailInBackground({ sendMail }, "a@test.com", "Oi", { a: 1 }, "x.hbs");
        await flush();

        expect(sendMail).toHaveBeenCalledWith("a@test.com", "Oi", { a: 1 }, "x.hbs");
        expect(log).not.toHaveBeenCalled();
    });

    it("should only log the failure, without the recipient", async () => {
        const unhandled = jest.fn();
        process.on("unhandledRejection", unhandled);
        sendMail.mockRejectedValue(new Error("smtp fora"));

        sendMailInBackground({ sendMail }, "a@test.com", "Oi", {}, "x.hbs");
        await flush();
        process.removeListener("unhandledRejection", unhandled);

        expect(unhandled).not.toHaveBeenCalled();
        const logged = JSON.stringify(log.mock.calls);
        expect(logged).toContain("smtp fora");
        expect(logged).not.toContain("a@test.com");
    });
});
