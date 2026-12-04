CREATE TABLE "formation_inscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"formation_id" uuid NOT NULL,
	"utilisateur_id" uuid NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "formations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text DEFAULT 'formation' NOT NULL,
	"titre" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"theme" text DEFAULT '' NOT NULL,
	"publics" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"acces" text DEFAULT 'essentiel' NOT NULL,
	"format" text DEFAULT 'Présentiel' NOT NULL,
	"lieu" text DEFAULT '' NOT NULL,
	"organisme" text DEFAULT '' NOT NULL,
	"date" date NOT NULL,
	"heure_debut" text DEFAULT '' NOT NULL,
	"heure_fin" text DEFAULT '' NOT NULL,
	"duree" text DEFAULT '' NOT NULL,
	"places" integer DEFAULT 20 NOT NULL,
	"statut" text DEFAULT 'Brouillon' NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "formation_inscriptions" ADD CONSTRAINT "formation_inscriptions_formation_id_formations_id_fk" FOREIGN KEY ("formation_id") REFERENCES "public"."formations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "formation_inscriptions" ADD CONSTRAINT "formation_inscriptions_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "formation_inscriptions_unique" ON "formation_inscriptions" USING btree ("formation_id","utilisateur_id");--> statement-breakpoint
CREATE INDEX "formations_date_idx" ON "formations" USING btree ("date");