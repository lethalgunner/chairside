ALTER TABLE "invoice_series" ADD COLUMN "real_last_number" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "invoices" ADD COLUMN "test_series" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "invoices" ADD COLUMN "patient_name" text;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "workspace_code" text;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "sandbox_of" uuid;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "sandbox_built_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "real_bills_from" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "receipts" ADD COLUMN "test_series" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "receipts" ADD COLUMN "patient_name" text;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "env" text DEFAULT 'live' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "live_user_id" uuid;--> statement-breakpoint
-- Hand-written (ADR-024). Six digits: five random, the last a Damm check digit (src/domain/workspace.ts is the same sum).
CREATE FUNCTION public.new_workspace_code() RETURNS text LANGUAGE plpgsql VOLATILE SET search_path = pg_catalog AS $fn$
DECLARE
  damm constant text[] := array['0317598642', '7092154863', '4206871359', '1750983426', '6123045978', '3674209581', '5869720134', '8945362017', '9438617205', '2581436790'];
  d text;
  c int;
BEGIN
  LOOP
    d := (10000 + floor(random() * 90000))::int::text;
    c := 0;
    FOR i IN 1..5 LOOP
      c := substr(damm[c + 1], substr(d, i, 1)::int + 1, 1)::int;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM public.organisations WHERE workspace_code = d || c) THEN
      RETURN d || c;
    END IF;
  END LOOP;
END
$fn$;--> statement-breakpoint
-- One at a time, so that each sees the codes already given out.
DO $do$
DECLARE r record;
BEGIN
  FOR r IN SELECT id FROM public.organisations WHERE workspace_code IS NULL ORDER BY created_at LOOP
    UPDATE public.organisations SET workspace_code = public.new_workspace_code() WHERE id = r.id;
  END LOOP;
END
$do$;--> statement-breakpoint
ALTER TABLE "organisations" ALTER COLUMN "workspace_code" SET DEFAULT public.new_workspace_code();--> statement-breakpoint
CREATE FUNCTION public.keep_workspace_code() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
BEGIN
  IF OLD.workspace_code IS NOT NULL AND NEW.workspace_code IS DISTINCT FROM OLD.workspace_code THEN
    RAISE EXCEPTION 'A workspace ID never changes';
  END IF;
  IF NEW.sandbox_of IS DISTINCT FROM OLD.sandbox_of THEN
    RAISE EXCEPTION 'A clinic cannot become a sandbox, or stop being one';
  END IF;
  RETURN NEW;
END
$fn$;--> statement-breakpoint
CREATE TRIGGER organisations_keep_workspace_code BEFORE UPDATE ON "organisations" FOR EACH ROW EXECUTE FUNCTION public.keep_workspace_code();--> statement-breakpoint
ALTER TABLE "organisations" ADD CONSTRAINT "organisations_sandbox_of_organisations_id_fk" FOREIGN KEY ("sandbox_of") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_live_user_id_users_id_fk" FOREIGN KEY ("live_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "organisations_workspace_code_unique" ON "organisations" USING btree ("workspace_code");--> statement-breakpoint
CREATE UNIQUE INDEX "organisations_sandbox_of_unique" ON "organisations" USING btree ("sandbox_of");--> statement-breakpoint
CREATE UNIQUE INDEX "users_live_user_unique" ON "users" USING btree ("live_user_id");--> statement-breakpoint
ALTER TABLE "organisations" ADD CONSTRAINT "organisations_code_check" CHECK (("organisations"."sandbox_of" is null) = ("organisations"."workspace_code" is not null));--> statement-breakpoint
ALTER TABLE "organisations" ADD CONSTRAINT "organisations_sandbox_check" CHECK ("organisations"."sandbox_of" is null or ("organisations"."real_bills_from" is null and not "organisations"."is_demo"));--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_env_check" CHECK ("sessions"."env" in ('live', 'sandbox'));