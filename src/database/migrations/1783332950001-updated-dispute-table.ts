import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedDisputeTable1783332950001 implements MigrationInterface {
    name = 'UpdatedDisputeTable1783332950001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" ADD "attachments" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" DROP COLUMN "attachments"`);
    }

}
