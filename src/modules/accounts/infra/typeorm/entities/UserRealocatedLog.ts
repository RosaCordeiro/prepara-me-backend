import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryColumn,
} from "typeorm";
import { v4 as uuidV4 } from "uuid";

import { UserReturnEventTypeEnum } from "@modules/accounts/enums/UserReturnEventTypeEnum";
import { User } from "./User";

@Entity("users_realocated_logs")
class UserRealocatedLog {
    @PrimaryColumn()
    id: string;

    @Column()
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: "userId" })
    user: User;

    @Column({ type: "varchar", length: 32, default: UserReturnEventTypeEnum.EMPLOYMENT })
    type: UserReturnEventTypeEnum;

    @Column({ name: "company_name", type: "varchar", length: 120, nullable: true })
    company_name?: string;

    @Column({ name: "job_title", type: "varchar", length: 120, nullable: true })
    job_title?: string;

    @Column({ type: "varchar", length: 120, nullable: true })
    sector?: string;

    @Column({ name: "details_omitted", type: "boolean", default: false })
    details_omitted: boolean;

    @Column({
        name: "entrepreneurship_description",
        type: "text",
        nullable: true,
    })
    entrepreneurship_description?: string;

    @CreateDateColumn()
    created_at: Date;

    constructor(userId?: string, id?: string) {
        if (id) {
            this.id = id;
        }

        if (!this.id) {
            this.id = uuidV4();
        }

        if (userId) {
            this.userId = userId;
        }

        this.created_at = new Date();
    }
}

export { UserRealocatedLog };
