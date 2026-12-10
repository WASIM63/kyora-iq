import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatePromocodeTable1782972935287 implements MigrationInterface {
    name = 'UpdatePromocodeTable1782972935287'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_aa63dbe01a7ac5a1d1629e22fb3"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP CONSTRAINT "PK_c7b4f01710fda5afa056a2b4a35"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD CONSTRAINT "PK_c7b4f01710fda5afa056a2b4a35" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "promoCodeId"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "promoCodeId" uuid`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_aa63dbe01a7ac5a1d1629e22fb3" FOREIGN KEY ("promoCodeId") REFERENCES "promo_codes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_aa63dbe01a7ac5a1d1629e22fb3"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "promoCodeId"`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD "promoCodeId" integer`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP CONSTRAINT "PK_c7b4f01710fda5afa056a2b4a35"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD "id" SERIAL NOT NULL`);
        await queryRunner.query(`ALTER TABLE "promo_codes" ADD CONSTRAINT "PK_c7b4f01710fda5afa056a2b4a35" PRIMARY KEY ("id")`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_aa63dbe01a7ac5a1d1629e22fb3" FOREIGN KEY ("promoCodeId") REFERENCES "promo_codes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }
}
