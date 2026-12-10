import { MigrationInterface, QueryRunner } from "typeorm";

export class RemovePhoneFromUserTable1782899706707 implements MigrationInterface {
    name = 'RemovePhoneFromUserTable1782899706707'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phoneNumber"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "phoneNumber" character varying`);
    }

}
