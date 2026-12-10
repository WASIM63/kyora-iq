import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatedServiceTable1782882153256 implements MigrationInterface {
    name = 'UpdatedServiceTable1782882153256'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "services" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), CONSTRAINT "UQ_019d74f7abcdcb5a0113010cb03" UNIQUE ("name"), CONSTRAINT "PK_ba2d347a3168a296416c6c5ccb2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "consultants_services" ("consultantsId" uuid NOT NULL, "servicesId" uuid NOT NULL, CONSTRAINT "PK_24b1db4c2a407b57c0c6663523b" PRIMARY KEY ("consultantsId", "servicesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_38d625e122b780c50eac8113bf" ON "consultants_services" ("consultantsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_012de928647f37ddee0c237eaf" ON "consultants_services" ("servicesId") `);
        await queryRunner.query(`ALTER TABLE "consultants_services" ADD CONSTRAINT "FK_38d625e122b780c50eac8113bf3" FOREIGN KEY ("consultantsId") REFERENCES "consultants"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "consultants_services" ADD CONSTRAINT "FK_012de928647f37ddee0c237eafc" FOREIGN KEY ("servicesId") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "consultants_services" DROP CONSTRAINT "FK_012de928647f37ddee0c237eafc"`);
        await queryRunner.query(`ALTER TABLE "consultants_services" DROP CONSTRAINT "FK_38d625e122b780c50eac8113bf3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_012de928647f37ddee0c237eaf"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_38d625e122b780c50eac8113bf"`);
        await queryRunner.query(`DROP TABLE "consultants_services"`);
        await queryRunner.query(`DROP TABLE "services"`);
    }

}
