import { MigrationInterface, QueryRunner } from "typeorm";

export class PromoCodeTable1782906752496 implements MigrationInterface {
    name = 'PromoCodeTable1782906752496'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "promo_codes" ("id" SERIAL NOT NULL, "code" character varying NOT NULL, "discountPercentage" integer NOT NULL, "expiresAt" TIMESTAMP, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), CONSTRAINT "UQ_2f096c406a9d9d5b8ce204190c3" UNIQUE ("code"), CONSTRAINT "PK_c7b4f01710fda5afa056a2b4a35" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "promo_codes"`);
    }

}
