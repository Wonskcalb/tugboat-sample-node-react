# tugboat-sample-node-react

Notes app: a React frontend (`frontend/`, Vite) and an Express API (`backend/`) on PostgreSQL.
Run the API on port 8081 so the Vite dev and preview proxies find it.
- Backend: `cd backend && npm install && DATABASE_URL=postgres://postgres:test@localhost:5432/postgres PORT=8081 npm start`
- Frontend dev: `cd frontend && npm install && npm run dev` (open the printed URL)
- Frontend production: `cd frontend && npm install && npm run build && npm start` (PORT defaults to 8080)
