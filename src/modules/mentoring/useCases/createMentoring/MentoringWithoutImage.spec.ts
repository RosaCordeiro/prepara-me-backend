import "reflect-metadata";

import { DeleteMentoringUseCase } from "../deleteMentoring/DeleteMentoringUseCase";
import { GetMentoringByIdUseCase } from "../getMentoringById/GetMentoringByIdUseCase";
import { ListMentoringUseCase } from "../listMentoring/ListMentoringUseCase";
import { CreateMentoringUseCase } from "./CreateMentoringUseCase";

const repository = {
    create: jest.fn(async (data) => data),
    findById: jest.fn(),
    paginate: jest.fn(),
    removeUsers: jest.fn(),
    delete: jest.fn(),
};
const storage = {
    save: jest.fn(async (file: string) => `salvo-${file}`),
    delete: jest.fn(),
};
const google = {
    scheduleEvent: jest.fn(async () => ({
        data: { hangoutLink: "https://meet.test/abc", id: "evento-1" },
    })),
    cancelScheduledEvent: jest.fn(),
};
const specialists = {
    findById: jest.fn(async () => ({ user: { email: "mentor@test.com" } })),
};

function content() {
    return {
        title: "Mentoria",
        mentorId: "mentor-1",
        date: "2027-01-20T12:00",
    } as any;
}

describe("Mentoring without image", () => {
    const bucketUrl = process.env.AWS_BUCKET_URL;
    let createMentoring: CreateMentoringUseCase;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, "log").mockImplementation(() => undefined);
        process.env.AWS_BUCKET_URL = "https://bucket.test";
        createMentoring = new CreateMentoringUseCase(
            repository as any,
            storage as any,
            google as any,
            {} as any,
            specialists as any
        );
    });

    afterAll(() => {
        jest.restoreAllMocks();
        if (bucketUrl === undefined) {
            delete process.env.AWS_BUCKET_URL;
        } else {
            process.env.AWS_BUCKET_URL = bucketUrl;
        }
    });

    it("should create without image and still schedule the event", async () => {
        const mentoring = await createMentoring.execute(content());

        expect(mentoring.image).toBe("");
        expect(mentoring.linkMeet).toBe("https://meet.test/abc");
        expect(google.scheduleEvent).toHaveBeenCalledTimes(1);
        expect(storage.save).not.toHaveBeenCalled();
    });

    it("should keep saving the image when one is sent", async () => {
        const mentoring = await createMentoring.execute(content(), "foto.png");

        expect(storage.save).toHaveBeenCalledWith("foto.png", "mentoring");
        expect(mentoring.image).toBe("salvo-foto.png");
    });

    it("should only build the image url when there is an image", async () => {
        repository.paginate.mockResolvedValue({
            data: [{ image: "" }, { image: "foto.png" }],
        });
        repository.findById.mockResolvedValue({
            id: "1",
            image: "",
            date: new Date(),
        });

        const { data } = await new ListMentoringUseCase(
            repository as any
        ).execute(1, 10, "user-1");
        const single = await new GetMentoringByIdUseCase(
            repository as any
        ).execute("1");

        expect(data.map((item) => item.image)).toEqual([
            "",
            "https://bucket.test/mentoring/foto.png",
        ]);
        expect(single.image).toBe("");
    });

    it("should only delete the stored file when there is an image", async () => {
        const deleteMentoring = new DeleteMentoringUseCase(
            repository as any,
            google as any,
            storage as any
        );

        repository.findById.mockResolvedValue({ image: "", eventId: "e" });
        await deleteMentoring.execute("1");
        expect(storage.delete).not.toHaveBeenCalled();

        repository.findById.mockResolvedValue({ image: "a.png", eventId: "e" });
        await deleteMentoring.execute("2");
        expect(storage.delete).toHaveBeenCalledWith("a.png", "mentoring");
    });
});
