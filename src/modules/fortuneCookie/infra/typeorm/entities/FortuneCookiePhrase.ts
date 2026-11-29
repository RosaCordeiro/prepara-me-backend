import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryColumn,
    UpdateDateColumn,
} from "typeorm";
import { v4 as uuidV4 } from "uuid";

import { FortuneCookiePhraseStatusEnum } from "@modules/fortuneCookie/enums/FortuneCookiePhraseStatusEnum";

@Entity("fortune_cookie_phrases")
class FortuneCookiePhrase {
    @PrimaryColumn()
    id: string;

    @Column({ type: "text" })
    text: string;

    @Column({ type: "varchar", length: 20, default: FortuneCookiePhraseStatusEnum.ACTIVE })
    status: FortuneCookiePhraseStatusEnum;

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

export { FortuneCookiePhrase };
