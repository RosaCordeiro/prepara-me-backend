import "reflect-metadata";
import { UserTypeEnum } from "@modules/accounts/enums/UserTypeEnum";

import { CancelSpecialistScheduleUseCase } from "./CancelSpecialistScheduleUseCase";

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe("cancel specialist schedule", () => {
    const cancelScheduledEvent = jest.fn();
    const sendMail = jest.fn();
    const saveSchedule = jest.fn();
    const unhandled = jest.fn();
    let useCase: CancelSpecialistScheduleUseCase;

    beforeEach(() => {
        jest.resetAllMocks();
        jest.spyOn(console, "log").mockImplementation(() => undefined);
        jest.spyOn(console, "error").mockImplementation(() => undefined);
        process.on("unhandledRejection", unhandled);
        saveSchedule.mockResolvedValue({ id: "schedule-1" });

        const schedule = {
            id: "schedule-1",
            dateSchedule: new Date("2031-01-01T10:00:00Z"),
            specialistId: "specialist-1",
            userId: "user-1",
            productId: "product-1",
            scheduleEventId: "event-1",
            user: { name: "User", email: "user@test.com" },
            specialist: { user: { name: "Spec", email: "spec@test.com" } },
        };

        useCase = new CancelSpecialistScheduleUseCase(
            { find: async () => [schedule], create: saveSchedule } as any,
            {} as any,
            { cancelScheduledEvent } as any,
            { findById: async () => ({ type: UserTypeEnum.ADMIN }) } as any,
            { sendMail },
            { create: jest.fn() } as any,
            { findById: async () => ({ duration: 30 }) } as any,
            {} as any
        );
    });

    afterEach(() => {
        process.removeListener("unhandledRejection", unhandled);
        jest.restoreAllMocks();
    });

    const cancel = async () => {
        const result = await useCase.execute(
            { id: "schedule-1", revertAvailableProduct: false },
            "admin-1"
        );
        await flush();
        return result;
    };

    it("should cancel the Google event and warn both people", async () => {
        cancelScheduledEvent.mockResolvedValue(undefined);
        sendMail.mockResolvedValue(undefined);

        await cancel();

        expect(cancelScheduledEvent).toHaveBeenCalledWith("primary", "event-1");
        expect(sendMail.mock.calls.map(([to]) => to)).toEqual([
            "user@test.com",
            "spec@test.com",
        ]);
    });

    it("should still cancel when Google and the e-mail fail", async () => {
        cancelScheduledEvent.mockRejectedValue(new Error("google fora"));
        sendMail.mockRejectedValue(new Error("smtp fora"));

        expect(await cancel()).toEqual({ id: "schedule-1" });
        expect(saveSchedule).toHaveBeenCalledTimes(1);
        expect(unhandled).not.toHaveBeenCalled();
    });
});
