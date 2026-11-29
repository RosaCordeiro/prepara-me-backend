import { FortuneCookiePhraseStatusEnum } from "../enums/FortuneCookiePhraseStatusEnum";

interface ICreateFortuneCookiePhraseDTO {
    id?: string;
    text: string;
    status: FortuneCookiePhraseStatusEnum;
}

export { ICreateFortuneCookiePhraseDTO };
