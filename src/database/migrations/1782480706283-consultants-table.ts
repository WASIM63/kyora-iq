import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConsultantsTable1782480706283 implements MigrationInterface {
  name = 'ConsultantsTable1782480706283';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "consultants" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "bio" character varying, "yearsOfExperience" integer NOT NULL, "rate" integer NOT NULL, "status" character varying NOT NULL DEFAULT 'active', "walletAmount" integer, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), "userId" uuid, CONSTRAINT "REL_64e735c94c7f27ffd5550167c9" UNIQUE ("userId"), CONSTRAINT "PK_a2475ae93be71a51af11c55d678" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "consultants_skills" ("consultantsId" uuid NOT NULL, "skillsId" uuid NOT NULL, CONSTRAINT "PK_6c1a06f27f5c490768acf3aea26" PRIMARY KEY ("consultantsId", "skillsId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_49724a4d818e1ec2fa5ecd4ff6" ON "consultants_skills" ("consultantsId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a28d172bd3993a88c4210c3c7f" ON "consultants_skills" ("skillsId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "consultants_services" ("consultantsId" uuid NOT NULL, "servicesId" uuid NOT NULL, CONSTRAINT "PK_24b1db4c2a407b57c0c6663523b" PRIMARY KEY ("consultantsId", "servicesId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_38d625e122b780c50eac8113bf" ON "consultants_services" ("consultantsId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_012de928647f37ddee0c237eaf" ON "consultants_services" ("servicesId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants" ADD CONSTRAINT "FK_64e735c94c7f27ffd5550167c9e" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_skills" ADD CONSTRAINT "FK_49724a4d818e1ec2fa5ecd4ff63" FOREIGN KEY ("consultantsId") REFERENCES "consultants"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_skills" ADD CONSTRAINT "FK_a28d172bd3993a88c4210c3c7ff" FOREIGN KEY ("skillsId") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_services" ADD CONSTRAINT "FK_38d625e122b780c50eac8113bf3" FOREIGN KEY ("consultantsId") REFERENCES "consultants"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_services" ADD CONSTRAINT "FK_012de928647f37ddee0c237eafc" FOREIGN KEY ("servicesId") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "consultants_services" DROP CONSTRAINT "FK_012de928647f37ddee0c237eafc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_services" DROP CONSTRAINT "FK_38d625e122b780c50eac8113bf3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_skills" DROP CONSTRAINT "FK_a28d172bd3993a88c4210c3c7ff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants_skills" DROP CONSTRAINT "FK_49724a4d818e1ec2fa5ecd4ff63"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consultants" DROP CONSTRAINT "FK_64e735c94c7f27ffd5550167c9e"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_012de928647f37ddee0c237eaf"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_38d625e122b780c50eac8113bf"`,
    );
    await queryRunner.query(`DROP TABLE "consultants_services"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a28d172bd3993a88c4210c3c7f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_49724a4d818e1ec2fa5ecd4ff6"`,
    );
    await queryRunner.query(`DROP TABLE "consultants_skills"`);
    await queryRunner.query(`DROP TABLE "consultants"`);
  }
}
