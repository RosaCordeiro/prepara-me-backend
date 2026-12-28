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
import { Company } from "@modules/company/infra/typeorm/entities/Company";
import { WhistleblowingReportStatusEnum } from "@modules/whistleblowing/enums/WhistleblowingReportStatusEnum";
import { WhistleblowingCategory } from "./WhistleblowingCategory";

@Entity("whistleblowing_reports")
class WhistleblowingReport {
    @PrimaryColumn()
    id: string;

    @Column({ name: "author_id" })
    author_id: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: "author_id" })
    author: User;

    @Column({ name: "company_id" })
    company_id: string;

    @ManyToOne(() => Company)
    @JoinColumn({ name: "company_id" })
    company: Company;

    @Column({ name: "category_id" })
    category_id: string;

    @ManyToOne(() => WhistleblowingCategory)
    @JoinColumn({ name: "category_id" })
    category: WhistleblowingCategory;

    @Column({ type: "text" })
    description: string;

    @Column({
        type: "varchar",
        length: 20,
        default: WhistleblowingReportStatusEnum.OPEN,
    })
    status: WhistleblowingReportStatusEnum;

    @CreateDateColumn()
    created_at: Date;

    @Column({ type: "timestamptz", nullable: true })
    resolved_at: Date | null;

    constructor() {
        if (!this.id) {
            this.id = uuidV4();
        }
    }
}

export { WhistleblowingReport };
