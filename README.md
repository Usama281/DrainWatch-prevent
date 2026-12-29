# DrainWatch Prevent

A contractor-led drainage, sanitation, and preventive-maintenance platform. This app is in a new folder; the existing `student-management-system` project has not been modified.

## Current implementation

- Responsive public website: home, about, services, industries, maintenance contracts, workflow, safety, projects, contact, and privacy notice.
- Inquiry capture with server-side Zod validation, honeypot, best-effort per-process throttling, and a narrow Supabase RPC that returns only an inquiry reference. The public request path cannot read inquiry records.
- Supabase migrations for organizations, profiles/roles, inquiry pipeline, quotations, contracts, work orders, finance records, schedules, teams, inspections, service reports, complaints, portfolio, audit/notification tables, and RLS policies.
- Admin sign-in and role-gated workspace, inquiry pipeline updates, follow-up reminders, database-driven inquiry analytics, service-demand breakdown, finance activity summary for finance roles, and CSV inquiry export.
- Inquiry analysis includes date ranges, funnel stages, service demand, monthly activity, and an export for deeper analysis in spreadsheet or Python tools.
- Empty states do not fabricate clients, work, testimonials, certifications, revenue, or project results.

The quotation builder, contract/work-order CRUD screens, workforce portal, full client portal, PDF generation, document uploads, verified payment screens, and external email/SMS integrations are not yet implemented. Their database foundation is included in part; do not treat this repository as production-complete until those workflows and the security tests are completed.

## Requirements

- Node.js 20.9 or later (Node.js and npm were not installed in the authoring environment).
- A Supabase project for persistent inquiries, authentication, and dashboards.

## Run locally (Windows PowerShell)

```powershell
cd .\drainwatch-prevent
Copy-Item .env.example .env.local
# Edit .env.local with the Supabase project URL and anon/public key.
npm install
npm run dev
```

Open <http://localhost:3000>.

Without Supabase settings the public pages still load, but inquiry submission returns a clear configuration error and protected dashboards do not show fake data.

## Configure Supabase

1. Create a Supabase project and copy its Project URL and public anon key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Apply migrations in order from `supabase/migrations/`. With the Supabase CLI installed and linked to the project:

   ```powershell
   npx supabase init
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

   Alternatively, apply each SQL migration in order through the Supabase SQL Editor. Do not apply them twice.
3. In Supabase Auth, create the first owner user from the dashboard (public staff registration is intentionally absent). Copy that user's UUID and execute this in the SQL editor, replacing the placeholders:

   ```sql
   insert into public.profiles (id, full_name, role, is_active)
   values ('AUTH_USER_UUID', 'Owner', 'super_admin', true)
   on conflict (id) do update
     set full_name = excluded.full_name,
         role = 'super_admin',
         is_active = true;
   ```

4. Sign in at `/admin/login`. Add future staff through the trusted Supabase Auth dashboard/invitation process, then assign the minimum required role to their `profiles` record. Never enable public staff registration.
5. Verify in Supabase that RLS is enabled on all private tables and that the inquiry RPC is available to `anon`. Do not put a Supabase service-role key in this app or any `NEXT_PUBLIC_` variable.

`NEXT_PUBLIC_SITE_URL` should be set to the canonical site origin before deployment. Contact phone, address, service coverage, company registrations, tax data, and bank instructions remain intentionally unconfigured until the owner supplies verified details.

## Build and checks

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```

## Analytics and data handling

The admin analytics are derived from saved Supabase records. Date-range selections affect inquiry trends, service demand, pipeline counts and conversion rate; the organization/contract/work-order cards are current snapshots. Verified receipts, invoiced amounts and recorded expenses are shown as separate measures. “Cash delta” means verified receipts less recorded expenses for a month; it is not accounting profit, recognized revenue, or a substitute for accounting/tax reporting.

The CSV export contains business contact details and inquiry descriptions. Treat downloaded exports as confidential and limit retention. The API applies a best-effort in-process rate limit; production hosting should add persistent rate limiting/WAF controls. Add an owner-approved privacy notice and retention policy before launch.

## Deployment

1. Install dependencies and verify `npm run typecheck`, `npm run lint`, and `npm run build` locally or in CI.
2. Deploy the app to a supported Node.js host (for example, Vercel) and set the three `NEXT_PUBLIC_` variables in the production environment.
3. Configure the Supabase Auth site URL and allowed redirect URLs to match the deployed origin.
4. Apply database migrations to the production Supabase project, create the initial Super Admin securely, and verify RLS with separate staff/client test accounts.
5. Configure a persistent rate limiter, backups, monitoring, verified company/contact information and any email provider before relying on production lead delivery.

No payment gateway, email, SMS, WhatsApp, map, storage upload, or external analytics provider is currently connected. No delivery is claimed for those integrations.
