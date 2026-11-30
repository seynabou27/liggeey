CREATE TABLE "abonnements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"utilisateur_id" uuid,
	"nom" text NOT NULL,
	"espace" text NOT NULL,
	"formule" text NOT NULL,
	"cycle" text DEFAULT 'Mensuel' NOT NULL,
	"montant" integer NOT NULL,
	"moyen" text,
	"depuis" date NOT NULL,
	"prochain" date,
	"statut" text DEFAULT 'Actif' NOT NULL,
	"usage" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"rappel_pour" date,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coachings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"utilisateur_id" uuid NOT NULL,
	"mentor_cle" text NOT NULL,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "embauches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cle" text,
	"candidature_id" uuid,
	"chercheur_id" uuid,
	"entreprise_id" uuid,
	"nom" text NOT NULL,
	"entreprise_nom" text NOT NULL,
	"poste" text NOT NULL,
	"contrat" text DEFAULT '' NOT NULL,
	"ville" text DEFAULT '' NOT NULL,
	"manager" text DEFAULT '' NOT NULL,
	"date_debut" date NOT NULL,
	"statut" text DEFAULT 'En période d’essai' NOT NULL,
	"ressenti" integer,
	"reponses" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"objectifs" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"evaluations" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"referent" jsonb,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "paiements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"numero" serial NOT NULL,
	"ref" text NOT NULL,
	"utilisateur_id" uuid,
	"client" text NOT NULL,
	"espace" text NOT NULL,
	"formule" text NOT NULL,
	"offre" text NOT NULL,
	"cycle" text DEFAULT 'Mensuel' NOT NULL,
	"montant" integer NOT NULL,
	"moyen" text NOT NULL,
	"telephone" text,
	"statut" text NOT NULL,
	"fournisseur" text NOT NULL,
	"jeton" text,
	"date" date NOT NULL,
	"confirme_le" timestamp with time zone,
	"donnees" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parametres" (
	"cle" text PRIMARY KEY NOT NULL,
	"valeur" jsonb NOT NULL,
	"mis_a_jour_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "signalements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"embauche_id" uuid,
	"auteur_id" uuid,
	"auteur" text NOT NULL,
	"espace" text NOT NULL,
	"concerne" text NOT NULL,
	"type" text NOT NULL,
	"description" text NOT NULL,
	"statut" text DEFAULT 'Ouvert' NOT NULL,
	"date" text NOT NULL,
	"ordre" integer,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "abonnements" ADD CONSTRAINT "abonnements_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coachings" ADD CONSTRAINT "coachings_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "embauches" ADD CONSTRAINT "embauches_candidature_id_candidatures_id_fk" FOREIGN KEY ("candidature_id") REFERENCES "public"."candidatures"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "embauches" ADD CONSTRAINT "embauches_chercheur_id_utilisateurs_id_fk" FOREIGN KEY ("chercheur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "embauches" ADD CONSTRAINT "embauches_entreprise_id_utilisateurs_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signalements" ADD CONSTRAINT "signalements_embauche_id_embauches_id_fk" FOREIGN KEY ("embauche_id") REFERENCES "public"."embauches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signalements" ADD CONSTRAINT "signalements_auteur_id_utilisateurs_id_fk" FOREIGN KEY ("auteur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "abonnements_utilisateur_unique" ON "abonnements" USING btree ("utilisateur_id");--> statement-breakpoint
CREATE UNIQUE INDEX "coachings_utilisateur_mentor_unique" ON "coachings" USING btree ("utilisateur_id","mentor_cle");--> statement-breakpoint
CREATE UNIQUE INDEX "embauches_candidature_unique" ON "embauches" USING btree ("candidature_id");--> statement-breakpoint
CREATE INDEX "embauches_chercheur_idx" ON "embauches" USING btree ("chercheur_id");--> statement-breakpoint
CREATE INDEX "embauches_entreprise_idx" ON "embauches" USING btree ("entreprise_id");--> statement-breakpoint
CREATE UNIQUE INDEX "paiements_ref_unique" ON "paiements" USING btree ("ref");--> statement-breakpoint
CREATE INDEX "paiements_utilisateur_idx" ON "paiements" USING btree ("utilisateur_id");--> statement-breakpoint
CREATE INDEX "paiements_statut_idx" ON "paiements" USING btree ("statut");--> statement-breakpoint
CREATE INDEX "signalements_statut_idx" ON "signalements" USING btree ("statut");