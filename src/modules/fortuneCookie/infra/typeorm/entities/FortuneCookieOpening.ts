import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryColumn,
} from "typeorm";
import { v4 as uuidV4 } from "uuid";

import { User } from "@modules/accounts/infra/typeorm/entities/User";
import { FortuneCookiePhrase } from "./FortuneCookiePhrase";

@Entity("fortune_cookie_openings")
class FortuneCookieOpening {
    @PrimaryColumn()
    id: string;

    @Column()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: "userId" })
    user: User;

    @Column()
    phraseId: string;

    @ManyToOne(() => FortuneCookiePhrase)
    @JoinColumn({ name: "phraseId" })
    phrase: FortuneCookiePhrase;

    @Column({ type: "date" })
    opened_on: string;

    @CreateDateColumn()
    created_at: Date;

    constructor() {
        if (!this.id) {
            this.id = uuidV4();
        }
    }
}

export { FortuneCookieOpening };
