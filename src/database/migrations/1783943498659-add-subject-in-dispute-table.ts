import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSubjectInDisputeTable1783943498659 implements MigrationInterface {
    name = 'AddSubjectInDisputeTable1783943498659'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" ADD "subject" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" DROP COLUMN "subject"`);
    }

}
