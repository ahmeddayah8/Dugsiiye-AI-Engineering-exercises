# Wadaag Chat

A local AI chatbot that opens directly to the conversation. New chat starts a
blank thread. After you send a message, the sidebar lists the conversation using
the first message as its title. History lives in this browser on this address.

## Start on Windows

1. Open the project folder in VS Code and open its terminal.
2. Run `npm ci`.
3. Create `.env.local` next to `package.json`, using `.env.example` as a template.
   Add your OpenAI API key on the `OPENAI_API_KEY=` line.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

Set `OPENAI_MODEL` if you want to choose a different OpenAI model available to
your API key. Use the server URL printed by Next.js if port 3000 is busy.
Conversations are separate for each browser profile and port. Clearing site data
clears the history. Use locally because the API route is accessible without an account.

Built with Next.js, React, AI SDK v5 and browser localStorage.
