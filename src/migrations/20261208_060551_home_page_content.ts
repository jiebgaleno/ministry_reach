import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar DEFAULT 'Ministry Reach',
  	"hero_background_id" integer,
  	"family_eyebrow" varchar DEFAULT 'A little about us',
  	"family_heading" varchar DEFAULT 'Our Family',
  	"family_copy" varchar DEFAULT 'Daniel and Lily...',
  	"family_image_id" integer,
  	"family_image_alt" varchar DEFAULT 'Daniel and Lily together outdoors',
  	"daniel_eyebrow" varchar DEFAULT 'Our journey',
  	"daniel_heading" varchar DEFAULT 'Daniel''s Story',
  	"daniel_copy" varchar DEFAULT 'Daniel is a passionate individual who has dedicated his life to serving others. His journey began in his early years, where he discovered a deep sense of purpose and a desire to make a positive impact on the world around him. Through his experiences, Daniel has developed a unique perspective that drives his commitment to helping those in need.',
  	"daniel_image_id" integer,
  	"daniel_image_alt" varchar DEFAULT 'Daniel smiling outdoors',
  	"lily_eyebrow" varchar DEFAULT 'Her journey',
  	"lily_heading" varchar DEFAULT 'Lily''s Story',
  	"lily_copy" varchar DEFAULT 'Lily''s story is coming soon.',
  	"lily_image_id" integer,
  	"lily_image_alt" varchar DEFAULT 'Lily smiling outdoors',
  	"prayer_eyebrow" varchar DEFAULT 'Together in prayer',
  	"prayer_heading" varchar DEFAULT 'Pray with us',
  	"prayer_copy" varchar DEFAULT 'Wherever you are in the world, you can share a prayer request with our ministry. We''d be honored to pray with you.',
  	"prayer_form_url" varchar DEFAULT '',
  	"prayer_form_button_label" varchar DEFAULT 'Send a prayer request',
  	"prayer_form_unavailable_label" varchar DEFAULT 'Prayer form coming soon',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "about" ADD COLUMN "mission_vision_eyebrow" varchar DEFAULT 'Who we are' NOT NULL;
  ALTER TABLE "about" ADD COLUMN "faith_eyebrow" varchar DEFAULT 'What we believe' NOT NULL;
  ALTER TABLE "home" ADD CONSTRAINT "home_hero_background_id_media_id_fk" FOREIGN KEY ("hero_background_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_family_image_id_media_id_fk" FOREIGN KEY ("family_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_daniel_image_id_media_id_fk" FOREIGN KEY ("daniel_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_lily_image_id_media_id_fk" FOREIGN KEY ("lily_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_hero_background_idx" ON "home" USING btree ("hero_background_id");
  CREATE INDEX "home_family_image_idx" ON "home" USING btree ("family_image_id");
  CREATE INDEX "home_daniel_image_idx" ON "home" USING btree ("daniel_image_id");
  CREATE INDEX "home_lily_image_idx" ON "home" USING btree ("lily_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home" CASCADE;
  ALTER TABLE "about" DROP COLUMN "mission_vision_eyebrow";
  ALTER TABLE "about" DROP COLUMN "faith_eyebrow";`)
}
