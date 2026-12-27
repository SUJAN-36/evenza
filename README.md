# ✦ Evenza

*Your gateway to great events.*

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)


[Open the demo](https://evenza-app-blond.vercel.app/) · [Run locally](#run-locally) · [Explore the code](#explore-the-code)

Evenza is a full-stack event booking app built as a BCA mini project. You can search for an event by city, save it for later, choose seats and download a QR ticket. Administrators use a separate dashboard to publish events and review bookings.

## Try a booking

1. Create a demo account with a unique test password.
2. Open **Events**, search by title or location, and filter by category. Bookmark an event to find it again under **Saved Events**.
3. Pick an event with availability. Choose seats if it has a seating chart, or select a ticket quantity.
4. Review the total and choose **Cash on Arrival** to try checkout without entering payment details.
5. Open **My Bookings** to inspect the booking reference, download the ticket as a PNG or cancel the booking.

> Checkout is simulated. Use test data only. The demo does not process payments or issue admission to real events.

## What’s inside

| Area | Features |
| --- | --- |
| Discovery | Event cards, category filters, location search, venue details and saved events |
| Booking | Seat selection, order summary, simulated checkout, booking history and cancellations |
| Tickets | QR code rendered with `qrcode.react` and PNG export with `html2canvas` |
| Account | Registration, sign-in, profile editing and password changes |
| Administration | Event creation and editing, image uploads, booking review and user role management |

The interface pairs dark navy backgrounds with cyan accents. Loading skeletons keep event cards in place while data arrives. Framer Motion handles page transitions and staggered card entrances.


## 📸 Screenshots

### Landing Page
![Evenza Landing Page](screenshots/landing.png)

### Event Discovery
![Event Discovery](screenshots/events.png)

### Interactive Seat Selection
![Seat Selection](screenshots/seat-selection.png)

### Digital Ticket with QR Code
![Digital Ticket](screenshots/qr-ticket.png)


## Explore the code

| Path | Responsibility |
| --- | --- |
| [Frontend](./evenza-frontend/) | React, Vite, React Router and CSS |
| [Pages](./evenza-frontend/src/pages/) | Event discovery, checkout, account screens and the admin dashboard |
| [Components](./evenza-frontend/src/components/) | Shared navigation, route guards and ticket rendering |
| [API client](./evenza-frontend/src/services/api.js) | Sends browser requests to Flask and handles API responses |
| [Flask app](./evenza-backend/app.py) | Registers blueprints, configures sessions and serves uploaded images |
| [API routes](./evenza-backend/routes/) | Handles authentication, events, bookings, users, saved events and profiles |
| [Database](./evenza-backend/database.py) | Initializes SQLite and provides database connections |

### From event to ticket

The event page requests listings from `GET /api/events/`. Selecting a card opens the event detail page. At checkout, the React client submits the booking to `POST /api/bookings/`. Flask records it in SQLite. **My Bookings** retrieves the signed-in user’s records through `GET /api/bookings/my`, and the browser renders the QR ticket.

Saving an event creates a separate link between a user and an event in `saved_events`. A bookmark does not reserve a seat.

## Run locally

Use Git, Python 3, Node.js and npm. The commands below use Windows PowerShell. Start each terminal in the cloned repository root.

```powershell
git clone https://github.com/SUJAN-36/evenza.git
cd evenza
```

### 1. Configure a local copy

Before testing, search the frontend source for hosted API URLs. This keeps development requests away from the shared demo.

- In `src/services/api.js` under the frontend, set `BASE_URL` to `http://localhost:5000/api`. Check the separate image upload request and any direct requests in `src/pages/Profile.jsx` too.
- In the backend, allow `http://localhost:5173` in the Flask CORS configuration. For local HTTP only, use `SESSION_COOKIE_SAMESITE = "Lax"` and `SESSION_COOKIE_SECURE = False`. Keep the deployed HTTPS cookie settings separate.
- Use a fresh local SQLite database and a writable `uploads/` directory. If the upload route constructs an absolute image URL, point it to `http://localhost:5000/uploads/<filename>` for local testing.

### 2. Start Flask

```powershell
cd evenza-backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install Flask Flask-Cors
.\.venv\Scripts\python.exe -c "from database import init_db; init_db()"
.\.venv\Scripts\python.exe -m flask --app app run --port 5000
```

Leave the terminal running. The Flask server handles API requests. Open the React app below to use the website.

### 3. Start React in a second terminal

```powershell
cd evenza-frontend
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173). If Vite selects a different port, update the allowed frontend origin in Flask. To build the frontend, run `npm run build` in the same directory.

## Deployment notes

The demo uses **Vercel** for the React frontend and **PythonAnywhere** for Flask, SQLite and uploaded images. The frontend build output is `evenza-frontend/dist`.

- **Missing accounts or events after a restart?** Check which SQLite file Flask opens. A relative path can resolve differently under a hosted WSGI process.
- **Images upload but do not display?** Confirm that the upload handler and the Flask image route use the same absolute directory. Check that hosted image URLs include `https://`.

## Project scope

Evenza demonstrates the booking workflow. Production use would require payment gateway integration, concurrent seat reservation checks and ticket verification at entry.

---

Built by [Sujan Devadiga](https://github.com/SUJAN-36)
