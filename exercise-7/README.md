# Role Fit

Role Fit helps self-taught developers compare their CV with a remote job posting
before applying. Paste both texts to get a requirement-by-requirement review,
an evidence match score and practical improvements. **Try an example** opens a
prewritten review of fictional inputs and works without credentials.

## Stack

- Next.js App Router, React and TypeScript
- Vercel AI SDK v5 `generateText` with schema-constrained structured output
- OpenAI and Zod
- Neon PostgreSQL for aggregate review metrics

Required items count twice as much as preferred items. Partial evidence receives
half credit. The score summarizes evidence in the text and does not predict
whether an employer will accept an application.

## Run locally

1. Install Node.js 22 or newer and run `npm ci`.
2. Create a Neon PostgreSQL database and run [db/schema.sql](db/schema.sql) in
   its SQL editor.
3. Copy `.env.example` to `.env.local` and fill in the values below.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

| Variable | Placeholder |
| --- | --- |
| `OPENAI_API_KEY` | `your_openai_api_key` |
| `OPENAI_MODEL` | `gpt-4o-mini` |
| `DATABASE_URL` | `postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require` |

On the live path the CV and job description are sent to the configured model.
Remove contact details before submitting. The application stores the score,
requirement count and a timestamp in PostgreSQL.

## Publish

Push this folder to a public GitHub repository. Import that repository in Vercel,
select the Next.js preset and add the variables above as server-side environment
variables. Apply the SQL schema before testing the deployed app. Use deployment
protection or add authentication and rate limits before making a paid inference
endpoint available to unknown users.

## Reflection

The hardest part was making a score explainable while keeping the model from
inventing qualifications. The schema separates requirements from evidence, and
the server calculates the number from an explicit rubric. In a next version I
would add verified source excerpts, private review history, and a Somali output
option.
