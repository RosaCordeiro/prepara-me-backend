import { ICreateFortuneCookiePhraseDTO } from "../dtos/ICreateFortuneCookiePhraseDTO";
import { FortuneCookiePhrase } from "../infra/typeorm/entities/FortuneCookiePhrase";

interface IFortuneCookiePhraseRepository {
    create(data: ICreateFortuneCookiePhraseDTO): Promise<FortuneCookiePhrase>;
    findAll(): Promise<FortuneCookiePhrase[]>;
    findById(id: string): Promise<FortuneCookiePhrase | undefined>;
    findRandomActive(): Promise<FortuneCookiePhrase | undefined>;
    countActive(): Promise<number>;
    delete(id: string): Promise<void>;
}

export { IFortuneCookiePhraseRepository };
