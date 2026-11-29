import { ICreateFortuneCookieOpeningDTO } from "../dtos/ICreateFortuneCookieOpeningDTO";
import { FortuneCookieOpening } from "../infra/typeorm/entities/FortuneCookieOpening";

interface IFortuneCookieOpeningRepository {
    create(data: ICreateFortuneCookieOpeningDTO): Promise<FortuneCookieOpening>;
    findByUserAndDay(
        userId: string,
        openedOn: string
    ): Promise<FortuneCookieOpening | undefined>;
}

export { IFortuneCookieOpeningRepository };
