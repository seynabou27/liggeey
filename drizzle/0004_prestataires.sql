CREATE TABLE "avis" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"prestataire_id" uuid NOT NULL,
	"auteur" text NOT NULL,
	"service" text,
	"note" integer NOT NULL,
	"date" text,
	"commentaire" text DEFAULT '' NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "missions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"numero" serial NOT NULL,
	"prestataire_id" uuid,
	"prestataire_nom" text NOT NULL,
	"client_id" uuid,
	"client_nom" text NOT NULL,
	"titre" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"budget" text DEFAULT '' NOT NULL,
	"statut" text DEFAULT 'En attente' NOT NULL,
	"contre_offre" text,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"prestataire_id" uuid,
	"prestataire_nom" text NOT NULL,
	"nom" text NOT NULL,
	"categorie" text DEFAULT '' NOT NULL,
	"tarif_base" text DEFAULT '' NOT NULL,
	"disponible" boolean DEFAULT true NOT NULL,
	"suspendu" boolean DEFAULT false NOT NULL,
	"archive" boolean DEFAULT false NOT NULL,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "avis" ADD CONSTRAINT "avis_prestataire_id_utilisateurs_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "missions" ADD CONSTRAINT "missions_prestataire_id_utilisateurs_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "missions" ADD CONSTRAINT "missions_client_id_utilisateurs_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_prestataire_id_utilisateurs_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "avis_prestataire_idx" ON "avis" USING btree ("prestataire_id");--> statement-breakpoint
CREATE INDEX "missions_prestataire_idx" ON "missions" USING btree ("prestataire_id");--> statement-breakpoint
CREATE INDEX "missions_client_idx" ON "missions" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "services_prestataire_idx" ON "services" USING btree ("prestataire_id");