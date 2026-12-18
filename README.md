# Vetta

Use Node.js 22.12+ and run `npm ci`. Set `MONGODB_URI` in the server environment or copy `.env.example` to `.env` and edit the connection string. Include the database name in the URI. Keep credentials out of Git and browser code.

Run `npm start` and open http://localhost:3000. Set PORT to change the port.

The Italian site advertises a fictional 14-day simulated trading trial. It collects callback requests. It does not activate accounts, send notifications or execute trades.

POST /api/trial accepts JSON containing name, phone and experience ("si" or "no"). MongoDB stores these fields and a created timestamp in the trial_requests collection. The server returns 201 after an acknowledged write and 503 on database failure. There is no local file fallback.

Before collecting real leads, configure HTTPS and MongoDB TLS, restrict database access, set up abuse protection and deletion procedures, and complete the operator's privacy notice. Confirm trial terms and product claims with the operator.
