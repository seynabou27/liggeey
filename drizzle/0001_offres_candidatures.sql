CREATE TABLE "candidatures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offre_id" uuid NOT NULL,
	"candidat_id" uuid,
	"candidat" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"lettre" text DEFAULT '' NOT NULL,
	"statut" text DEFAULT 'Nouveau' NOT NULL,
	"etape" integer DEFAULT 1 NOT NULL,
	"statut_candidat" text DEFAULT 'Candidature reçue' NOT NULL,
	"embauche" boolean DEFAULT false NOT NULL,
	"motif" text,
	"date" date DEFAULT now() NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offres" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid,
	"entreprise_nom" text NOT NULL,
	"secteur" text DEFAULT '' NOT NULL,
	"categorie" text,
	"titre" text NOT NULL,
	"contrat" text NOT NULL,
	"localisation" text NOT NULL,
	"experience" text,
	"salaire" text,
	"description" text DEFAULT '' NOT NULL,
	"missions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"competences" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"date_limite" text,
	"statut" text DEFAULT 'En vérification' NOT NULL,
	"sponsorisee" boolean DEFAULT false NOT NULL,
	"publiee_le" date,
	"soumise_le" date,
	"motif_refus" text,
	"decision" jsonb,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_offre_id_offres_id_fk" FOREIGN KEY ("offre_id") REFERENCES "public"."offres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_candidat_id_utilisateurs_id_fk" FOREIGN KEY ("candidat_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offres" ADD CONSTRAINT "offres_entreprise_id_utilisateurs_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "candidatures_offre_idx" ON "candidatures" USING btree ("offre_id");--> statement-breakpoint
CREATE INDEX "candidatures_candidat_idx" ON "candidatures" USING btree ("candidat_id");--> statement-breakpoint
CREATE UNIQUE INDEX "candidatures_offre_candidat_unique" ON "candidatures" USING btree ("offre_id","candidat_id");--> statement-breakpoint
CREATE INDEX "offres_statut_idx" ON "offres" USING btree ("statut");--> statement-breakpoint
CREATE INDEX "offres_entreprise_idx" ON "offres" USING btree ("entreprise_id");