CREATE TABLE "cap_jeunes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cle" text NOT NULL,
	"utilisateur_id" uuid,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mentorat_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mentor_cle" text NOT NULL,
	"mentore_cle" text NOT NULL,
	"date" text NOT NULL,
	"note" text NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mentorat_seances" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mentor_cle" text NOT NULL,
	"mentore_cle" text NOT NULL,
	"date" text NOT NULL,
	"heure" text NOT NULL,
	"format" text NOT NULL,
	"statut" text NOT NULL,
	"message" text,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cap_jeunes" ADD CONSTRAINT "cap_jeunes_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cap_jeunes_cle_unique" ON "cap_jeunes" USING btree ("cle");--> statement-breakpoint
CREATE UNIQUE INDEX "cap_jeunes_utilisateur_unique" ON "cap_jeunes" USING btree ("utilisateur_id");--> statement-breakpoint
CREATE INDEX "mentorat_notes_mentore_idx" ON "mentorat_notes" USING btree ("mentore_cle");--> statement-breakpoint
CREATE INDEX "mentorat_seances_mentor_idx" ON "mentorat_seances" USING btree ("mentor_cle");--> statement-breakpoint
CREATE INDEX "mentorat_seances_mentore_idx" ON "mentorat_seances" USING btree ("mentore_cle");