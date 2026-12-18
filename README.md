# Vetta

Run `npm start` with Node.js 22+ and open http://localhost:3000. No build or package installation is required. Set PORT to change the port.

The Italian site advertises a fictional 14-day simulated trading trial. It collects callback requests. It does not activate accounts, send notifications or execute trades.

POST /api/trial accepts JSON containing name, phone and experience ("si" or "no"). Submissions are appended to data/requests.jsonl, excluded from Git and static routes. Set DATA_DIR to use a private persistent directory. Serve through the Node app only. A generic static server can expose saved requests.

Before collecting real leads, configure HTTPS, abuse protection, restricted storage, deletion procedures and the operator's complete privacy notice. Confirm trial terms and product claims with the operator.
