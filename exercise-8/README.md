# Workflow Lab

A local Next.js exercise for sending requests from a frontend to Inngest.

## Run locally

In the project folder, use two terminals.

Terminal 1

```text
npm ci
npm run dev
```

Terminal 2

```text
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

Open http://localhost:3000. The Inngest Dev UI is at http://localhost:8288.
If Next.js uses a different port, change the URL in both places. No keys are
needed for local development. The project uses Inngest SDK v3.

## Observe the two flows

- **Approval**. Enter an action and click **Request approval**. Once it is
  waiting, click **Approve** or **Reject**. The API sends `workflow/approval`
  with the original request ID. `step.waitForEvent()` matches that ID.
  An approved action is simulated. If one hour passes without a decision, the
  run reports a timeout. For a quick experiment, change `1h` to `15s` in
  `lib/workflows.js` before starting a new run.
- **Data processing**. Click **Process sample data**. Three separate
  `step.run()` calls fetch sample names, transform them into email rows and
  save the result. Watch the steps in the Dev UI.

`app/page.js` sends fetch requests to `app/api/workflow/route.js`. That route
sends events to Inngest; it returns a request ID as soon as the event is queued.
The frontend polls by ID for changes. `app/api/inngest/route.js` registers the
two functions, and `lib/workflows.js` defines the steps.

Run status and sample results live in the local `.workflow-data` folder.
Use the same folder and a single local app instance. If the decision arrives
before Inngest registers the wait, **Resend approval** or **Resend rejection**
sends the same decision again. The API keeps the first choice for that request ID.
