import { MigrationInterface, QueryRunner } from "typeorm";

export class DisputeTable1783318775933 implements MigrationInterface {
    name = 'DisputeTable1783318775933'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "disputes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "description" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'open', "resolutionNote" character varying, "resolvedAt" TIMESTAMP, "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "bookingId" uuid, CONSTRAINT "REL_238a0a4e4dc39f4a8984e633fe" UNIQUE ("bookingId"), CONSTRAINT "PK_3c97580d01c1a4b0b345c42a107" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "disputes" ADD CONSTRAINT "FK_238a0a4e4dc39f4a8984e633fe3" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "disputes" DROP CONSTRAINT "FK_238a0a4e4dc39f4a8984e633fe3"`);
        await queryRunner.query(`DROP TABLE "disputes"`);
    }

}
