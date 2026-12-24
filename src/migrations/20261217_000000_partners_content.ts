import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "partners"
      ADD COLUMN "mission_board_heading" varchar DEFAULT 'Mission Board',
      ADD COLUMN "mission_board_link" varchar DEFAULT '',
      ADD COLUMN "sending_church_heading" varchar DEFAULT 'Sending Church',
      ADD COLUMN "sending_church_link" varchar DEFAULT '';

    ALTER TABLE "partners_pastors" ADD COLUMN "bio" varchar;
    ALTER TABLE "partners_pastors" ADD COLUMN "support_goal" numeric DEFAULT 100 NOT NULL;
    ALTER TABLE "partners_volunteers" ADD COLUMN "bio" varchar;
    ALTER TABLE "partners_volunteers" ADD COLUMN "support_goal" numeric DEFAULT 100 NOT NULL;

    CREATE TABLE "partners_pastors_supporters" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL
    );

    CREATE TABLE "partners_volunteers_supporters" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL
    );

    ALTER TABLE "partners_pastors_supporters" ADD CONSTRAINT "partners_pastors_supporters_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."partners_pastors"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "partners_volunteers_supporters" ADD CONSTRAINT "partners_volunteers_supporters_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."partners_volunteers"("id") ON DELETE cascade ON UPDATE no action;

    CREATE INDEX "partners_pastors_supporters_order_idx" ON "partners_pastors_supporters" USING btree ("_order");
    CREATE INDEX "partners_pastors_supporters_parent_id_idx" ON "partners_pastors_supporters" USING btree ("_parent_id");
    CREATE INDEX "partners_volunteers_supporters_order_idx" ON "partners_volunteers_supporters" USING btree ("_order");
    CREATE INDEX "partners_volunteers_supporters_parent_id_idx" ON "partners_volunteers_supporters" USING btree ("_parent_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE "partners_pastors_supporters" CASCADE;
    DROP TABLE "partners_volunteers_supporters" CASCADE;
    ALTER TABLE "partners_pastors" DROP COLUMN "support_goal";
    ALTER TABLE "partners_pastors" DROP COLUMN "bio";
    ALTER TABLE "partners_volunteers" DROP COLUMN "support_goal";
    ALTER TABLE "partners_volunteers" DROP COLUMN "bio";

    ALTER TABLE "partners"
      DROP COLUMN "mission_board_heading",
      DROP COLUMN "mission_board_link",
      DROP COLUMN "sending_church_heading",
      DROP COLUMN "sending_church_link";
  `)
}
