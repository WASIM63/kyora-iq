import { MigrationInterface, QueryRunner } from "typeorm";

export class WorkshopTable1783313853904 implements MigrationInterface {
    name = 'WorkshopTable1783313853904'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "workshops" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "topic" character varying NOT NULL, "description" character varying NOT NULL, "scheduledAt" TIMESTAMP NOT NULL, "durationMinutes" integer NOT NULL, "meetingLink" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'upcoming', "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), CONSTRAINT "PK_6d0e82a124f5b53df91c8989848" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "workshops"`);
    }

}
