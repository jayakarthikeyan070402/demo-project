# Demo: Frontend + Backend

## Run locally
Terminal 1 (backend):
  cd backend && npm install && npm start

Terminal 2 (frontend):
  cd frontend && python3 -m http.server 8080
  Open http://localhost:8080

## Use Postgres (RDS)
  DATABASE_URL=postgres://user:pass@host:5432/appdb DB_SSL=true npm start
