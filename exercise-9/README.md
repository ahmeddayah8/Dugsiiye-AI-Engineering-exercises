

## Run on Windows

Terminal 1

```powershell
npm ci
Copy-Item .env.example .env.local
```

Ku buuxi labada API key ee `.env.local`. Model-ku waa inuu taageeraa tool calls.
Kadib orod `npm run dev`.

Terminal 2

```powershell
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

Marka app-ku ka muuqdo Inngest Dev UI ee http://localhost:8288, fur
http://localhost:3000. Dooro market, storage iyo currency, kadib guji
**Find cheapest listing**. Isbarbardhiggu wuxuu ku kooban yahay bogagga la helay
iyo qiimaha alaabta. Shipping iyo canshuur laguma xisaabiyo.
