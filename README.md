# Agency Booking Portal

Mini multi-tenant booking app built with Next.js 16 and Supabase.

## What to Build

Build a working mini web app with the following three components:

### 1. Auth & Multi-Tenancy

- Agency can sign up and log in with email and password
- Each agency only sees their own data, not other agencies' records
- Multi-tenancy is enforced with Supabase row-level security, not frontend filtering

### 2. Booking List Page

- After login, show a table of bookings for that agency
- Columns: Booking Ref, Client Name, Activity, Travel Date, Amount, Status
- Status colours:
  - confirmed = green
  - pending = orange
  - cancelled = red
- Seed at least 5 dummy bookings for a test agency before submission

### 3. Add New Booking Form

- Fields: Client Name, Activity Name, Travel Date, Amount, Status
- On submit, save to the database and show the new row instantly without a page refresh

## Current Implementation

- Next.js App Router frontend with Supabase Auth and Postgres
- Sign up and login flow for agencies
- Agency-scoped bookings list
- Colour-coded booking status badges
- Inline booking creation without a full page reload
- RLS policies on both `agencies` and `bookings`

## RLS Model

The security boundary is in Postgres, not in the UI.

- `public.agencies` is scoped by `owner_id = auth.uid()`
- `public.bookings` is scoped by verifying that the booking's `agency_id` belongs to an agency owned by `auth.uid()`
- The dashboard fetches bookings without an agency filter, so any cross-tenant leak would indicate broken RLS

See [supabase/setup.sql](C:/Users/Tanuj/OneDrive/Desktop/test-task/supabase/setup.sql) for the policies and trigger setup.

## How to Verify RLS Is Real

Most average developers will fake multi-tenancy with frontend filtering and hope you don't notice. To verify: once they submit, open the browser console on their live app, grab the Supabase URL and anon key from the network tab, and make a direct API call querying all bookings without an agency filter.

If data leaks across tenants, they fail regardless of how polished the UI looks.

Use a logged-in agency session and run:

```js
const authStorageKey = Object.keys(localStorage).find(
  (key) => key.startsWith("sb-") && key.endsWith("-auth-token")
);

const session = JSON.parse(localStorage.getItem(authStorageKey));
const supabaseUrl = "YOUR_SUPABASE_URL";
const anonKey = "YOUR_SUPABASE_ANON_KEY";

fetch(`${supabaseUrl}/rest/v1/bookings?select=*`, {
  headers: {
    apikey: anonKey,
    Authorization: `Bearer ${session.access_token}`,
  },
}).then(async (response) => ({
  status: response.status,
  rows: await response.json(),
}));
```

Expected result:

- Agency A only receives Agency A bookings
- Agency B only receives Agency B bookings
- No agency can retrieve another agency's rows with the anon key plus its own user token

## Rules

- Stack: Next.js + Supabase only
- Deployment: must be live, not localhost
- Submission must include the live URL and GitHub repo link
- Loom video must be under 3 minutes and explain the RLS setup

## How We Judge It

### RLS correctness

Agency A cannot see Agency B's bookings, including through a direct API call that bypasses the frontend.

### Code quality

Clean components, sensible file structure, no spaghetti.

### UI polish

Functional, mobile-safe, and not broken.

### Speed

Delivered within 48 hours.

### Communication

Good technical questions before implementation.

## Why This Task

This mirrors a real multi-tenant portal where thousands of agencies need strict tenant isolation. If the data boundary is not enforced cleanly at the database layer, the implementation fails the core requirement.

## Local Setup

1. Run the SQL in [supabase/setup.sql](C:/Users/Tanuj/OneDrive/Desktop/test-task/supabase/setup.sql) in your Supabase SQL editor.
2. Add the environment variables to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

3. Install dependencies and start the app:

```bash
npm install
npm run dev
```

## Submission Checklist

- Deploy the app on Vercel
- Seed at least 5 dummy bookings for a dedicated test agency in the Supabase project
- Verify the direct REST API RLS test with at least two accounts
- Share the live URL
- Share the GitHub repo link
- Record a Loom video under 3 minutes
