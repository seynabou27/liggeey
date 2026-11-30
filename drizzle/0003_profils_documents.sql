CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"numero" serial NOT NULL,
	"utilisateur_id" uuid,
	"type" text NOT NULL,
	"nom" text NOT NULL,
	"mime" text NOT NULL,
	"taille" integer DEFAULT 0 NOT NULL,
	"contenu" "bytea",
	"statut" text,
	"actif" boolean DEFAULT true NOT NULL,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"decide_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profils" (
	"utilisateur_id" uuid PRIMARY KEY NOT NULL,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"verification" text DEFAULT 'a-transmettre' NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profils" ADD CONSTRAINT "profils_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "documents_utilisateur_idx" ON "documents" USING btree ("utilisateur_id","type");--> statement-breakpoint
CREATE INDEX "documents_type_idx" ON "documents" USING btree ("type","cree_le");