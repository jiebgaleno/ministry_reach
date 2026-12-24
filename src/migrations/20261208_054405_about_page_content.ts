import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "about_core_doctrines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "about_secondary_doctrines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"mission_vision_title" varchar DEFAULT 'MISSION & VISION STATEMENT' NOT NULL,
  	"mission_label" varchar DEFAULT 'MISSION' NOT NULL,
  	"mission" varchar DEFAULT 'To glorify God by reaching people with the Gospel of Jesus Christ, equipping believers to become faithful disciples, and multiplying Christ-centered leaders and churches who will carry the Gospel to future generations.' NOT NULL,
  	"vision_label" varchar DEFAULT 'VISION' NOT NULL,
  	"vision" varchar DEFAULT 'To see generations across Southeast Asia transformed by the Gospel through thriving local churches, equipped leaders, and multiplying disciples—while establishing places of training, retreat, and biblical education that prepare future missionaries and church planters for the work of the Great Commission.' NOT NULL,
  	"scripture_reference" varchar DEFAULT '2 Timothy 2:2 (KJV)' NOT NULL,
  	"scripture" varchar DEFAULT 'And the things that thou hast heard of me among many witnesses, the same commit thou to faithful men, who shall be able to teach others also.' NOT NULL,
  	"faith_title" varchar DEFAULT 'STATEMENT OF FAITH' NOT NULL,
  	"faith_subtitle" varchar DEFAULT 'Statement of Faith: Core Doctrines' NOT NULL,
  	"secondary_doctrines_title" varchar DEFAULT 'Secondary Doctrines' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "about_core_doctrines" ADD CONSTRAINT "about_core_doctrines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_secondary_doctrines" ADD CONSTRAINT "about_secondary_doctrines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "about_core_doctrines_order_idx" ON "about_core_doctrines" USING btree ("_order");
  CREATE INDEX "about_core_doctrines_parent_id_idx" ON "about_core_doctrines" USING btree ("_parent_id");
  CREATE INDEX "about_secondary_doctrines_order_idx" ON "about_secondary_doctrines" USING btree ("_order");
  CREATE INDEX "about_secondary_doctrines_parent_id_idx" ON "about_secondary_doctrines" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "about_core_doctrines" CASCADE;
  DROP TABLE "about_secondary_doctrines" CASCADE;
  DROP TABLE "about" CASCADE;`)
}
