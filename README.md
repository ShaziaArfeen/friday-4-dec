# GharKaam – Home Services Booking (React + Express)

## Run
```
npm run install:all
npm run dev        # starts API (5000) + React (5173)
```
Open http://localhost:5173

Or in two terminals: `npm run server` and `npm run client`.

## Stack
- Frontend: React 18 + Vite, plain CSS variables (day/night toggle, saved in localStorage)
- Backend: Node + Express, JSON file storage (server/db.json)
- API: GET /api/services, GET/POST /api/bookings, PATCH/DELETE /api/bookings/:id

To use MongoDB later, replace read()/write() in server/server.js.
