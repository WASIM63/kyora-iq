import { MigrationInterface, QueryRunner } from "typeorm";

export class BookingTable1782969966595 implements MigrationInterface {
    name = 'BookingTable1782969966595'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "bookings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "bookingId" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'pending', "hoursBooked" integer NOT NULL, "rateAtBooking" integer NOT NULL, "platformFee" integer NOT NULL, "tax" integer NOT NULL DEFAULT '0', "totalAmount" integer NOT NULL, "discountAmount" integer NOT NULL DEFAULT '0', "finalAmount" integer NOT NULL, "startTime" TIMESTAMP(0), "completedAt" TIMESTAMP(0), "cancelledAt" TIMESTAMP(0), "createdAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP(0) NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP(0), "clientId" uuid, "consultantId" uuid, "categoryId" uuid, "promoCodeId" integer, CONSTRAINT "UQ_35a5c2c23622676b102ccc3b113" UNIQUE ("bookingId"), CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_ea203405627b9fb15023dd75661" FOREIGN KEY ("clientId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_728e07cffb140e1266b53866c5a" FOREIGN KEY ("consultantId") REFERENCES "consultants"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_a8c8ed5d438d323dcdd49b294a0" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_aa63dbe01a7ac5a1d1629e22fb3" FOREIGN KEY ("promoCodeId") REFERENCES "promo_codes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_aa63dbe01a7ac5a1d1629e22fb3"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_a8c8ed5d438d323dcdd49b294a0"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_728e07cffb140e1266b53866c5a"`);
        await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_ea203405627b9fb15023dd75661"`);
        await queryRunner.query(`DROP TABLE "bookings"`);
    }

}
