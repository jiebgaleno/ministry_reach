import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "ministries" (
      "id" serial PRIMARY KEY NOT NULL,
      "page_heading" varchar DEFAULT 'Ministries',
      "in_reach_heading" varchar DEFAULT 'INREACH',
      "outreach_heading" varchar DEFAULT 'OUTREACH',
      "building_projects_heading" varchar DEFAULT 'BUILDING PROJECTS',
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );

    CREATE TABLE "ministries_in_reach" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar,
      "image_id" integer
    );
    CREATE TABLE "ministries_outreach" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar,
      "image_id" integer
    );
    CREATE TABLE "ministries_building_projects" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "description" varchar,
      "progress" numeric DEFAULT 0,
      "donate_link" varchar,
      "image_id" integer
    );

    ALTER TABLE "ministries_in_reach" ADD CONSTRAINT "ministries_in_reach_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "ministries_in_reach" ADD CONSTRAINT "ministries_in_reach_image_id_media_id_fk"
      FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "ministries_outreach" ADD CONSTRAINT "ministries_outreach_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "ministries_outreach" ADD CONSTRAINT "ministries_outreach_image_id_media_id_fk"
      FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "ministries_building_projects" ADD CONSTRAINT "ministries_building_projects_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "ministries_building_projects" ADD CONSTRAINT "ministries_building_projects_image_id_media_id_fk"
      FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    CREATE INDEX "ministries_in_reach_order_idx" ON "ministries_in_reach" ("_order");
    CREATE INDEX "ministries_in_reach_parent_id_idx" ON "ministries_in_reach" ("_parent_id");
    CREATE INDEX "ministries_outreach_order_idx" ON "ministries_outreach" ("_order");
    CREATE INDEX "ministries_outreach_parent_id_idx" ON "ministries_outreach" ("_parent_id");
    CREATE INDEX "ministries_building_projects_order_idx" ON "ministries_building_projects" ("_order");
    CREATE INDEX "ministries_building_projects_parent_id_idx" ON "ministries_building_projects" ("_parent_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE "ministries_building_projects" CASCADE;
    DROP TABLE "ministries_outreach" CASCADE;
    DROP TABLE "ministries_in_reach" CASCADE;
    DROP TABLE "ministries" CASCADE;
  `)
}
