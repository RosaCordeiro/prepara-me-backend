import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryColumn,
    UpdateDateColumn,
} from "typeorm";
import { v4 as uuidV4 } from "uuid";

import { WhistleblowingCategoryStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingCategoryStatusEnum";

@Entity("whistleblowing_categories")
class WhistleblowingCategory {
    @PrimaryColumn()
    id: string;

    @Column({ type: "varchar", length: 120 })
    name: string;

    @Column({
        type: "varchar",
        length: 20,
        default: WhistleblowingCategoryStatusEnum.ACTIVE,
    })
    status: WhistleblowingCategoryStatusEnum;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    constructor() {
        if (!this.id) {
            this.id = uuidV4();
        }
    }
}

export { WhistleblowingCategory };
