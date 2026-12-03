CREATE TABLE "regularisations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"prestataire_id" uuid,
	"prestataire_nom" text NOT NULL,
	"metier" text DEFAULT '' NOT NULL,
	"etape" text NOT NULL,
	"statut" text NOT NULL,
	"valeur" text DEFAULT '' NOT NULL,
	"document_id" uuid,
	"document_nom" text,
	"envoye_le" text,
	"motif" text,
	"soumis" boolean DEFAULT true NOT NULL,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"decide_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "regularisations" ADD CONSTRAINT "regularisations_prestataire_id_utilisateurs_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "regularisations" ADD CONSTRAINT "regularisations_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "regularisations_prestataire_etape_unique" ON "regularisations" USING btree ("prestataire_id","etape");--> statement-breakpoint
CREATE INDEX "regularisations_statut_idx" ON "regularisations" USING btree ("statut");