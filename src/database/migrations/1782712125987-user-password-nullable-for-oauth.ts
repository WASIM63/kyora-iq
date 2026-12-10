import { MigrationInterface, QueryRunner } from "typeorm";

export class UserPasswordNullableForOauth1782712125987 implements MigrationInterface {
    name = 'UserPasswordNullableForOauth1782712125987'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "lockedUntil" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "lockedUntil"`);
    }

}
