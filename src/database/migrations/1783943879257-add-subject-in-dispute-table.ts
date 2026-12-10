import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSubjectInDisputeTable1783943879257 implements MigrationInterface {
    name = 'AddSubjectInDisputeTable1783943879257'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" ALTER COLUMN "subject" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "disputes" ALTER COLUMN "subject" DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" ALTER COLUMN "subject" SET DEFAULT 'This is dispute subject'`);
        await queryRunner.query(`ALTER TABLE "disputes" ALTER COLUMN "subject" DROP NOT NULL`);
    }

}
