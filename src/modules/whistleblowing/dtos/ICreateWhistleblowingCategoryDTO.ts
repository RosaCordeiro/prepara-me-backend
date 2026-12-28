import { WhistleblowingCategoryStatusEnum } from "../enums/WhistleblowingCategoryStatusEnum";

interface ICreateWhistleblowingCategoryDTO {
    name: string;
    status?: WhistleblowingCategoryStatusEnum;
}

export { ICreateWhistleblowingCategoryDTO };
