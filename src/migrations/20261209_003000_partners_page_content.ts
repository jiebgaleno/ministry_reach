import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "partners" (
      "id" serial PRIMARY KEY NOT NULL,
      "eyebrow" varchar DEFAULT 'Together in the mission',
      "heading" varchar DEFAULT 'Meet Our Partners',
      "intro" varchar DEFAULT 'We are grateful for the pastors and volunteers who faithfully serve alongside us and help share the hope of the Gospel.',
      "pastors_heading" varchar DEFAULT 'Pastors',
      "pastors_copy" varchar DEFAULT 'Faithful leaders serving their churches and communities.',
      "volunteers_heading" varchar DEFAULT 'Volunteers',
      "volunteers_copy" varchar DEFAULT 'Dedicated people giving their time and gifts to serve others.',
      "signup_eyebrow" varchar DEFAULT 'Make a difference with us',
      "signup_heading" varchar DEFAULT 'Want to be a partner?',
      "signup_copy" varchar DEFAULT 'We would love to hear from you. Take the next step and join the work.',
      "signup_form_url" varchar DEFAULT '',
      "signup_button_label" varchar DEFAULT 'Sign up now',
      "signup_unavailable_label" varchar DEFAULT 'Sign-up form coming soon',
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );

    CREATE TABLE "partners_pastors" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "position" varchar NOT NULL,
      "photo_id" integer,
      "progress" numeric DEFAULT 100 NOT NULL
    );

    CREATE TABLE "partners_volunteers" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "position" varchar NOT NULL,
      "photo_id" integer,
      "progress" numeric DEFAULT 100 NOT NULL
    );

    ALTER TABLE "partners_pastors" ADD CONSTRAINT "partners_pastors_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "partners_pastors" ADD CONSTRAINT "partners_pastors_photo_id_media_id_fk"
      FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "partners_volunteers" ADD CONSTRAINT "partners_volunteers_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "partners_volunteers" ADD CONSTRAINT "partners_volunteers_photo_id_media_id_fk"
      FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    CREATE INDEX "partners_pastors_order_idx" ON "partners_pastors" USING btree ("_order");
    CREATE INDEX "partners_pastors_parent_id_idx" ON "partners_pastors" USING btree ("_parent_id");
    CREATE INDEX "partners_pastors_photo_id_idx" ON "partners_pastors" USING btree ("photo_id");
    CREATE INDEX "partners_volunteers_order_idx" ON "partners_volunteers" USING btree ("_order");
    CREATE INDEX "partners_volunteers_parent_id_idx" ON "partners_volunteers" USING btree ("_parent_id");
    CREATE INDEX "partners_volunteers_photo_id_idx" ON "partners_volunteers" USING btree ("photo_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE "partners_pastors" CASCADE;
    DROP TABLE "partners_volunteers" CASCADE;
    DROP TABLE "partners" CASCADE;
  `)
}
