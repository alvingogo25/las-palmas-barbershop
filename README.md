# Las Palmas Barbershop — Website & Studio CMS

Built in React (Next.js App Router + Tailwind CSS v4 + SQLite via `node:sqlite`) from the **Las Palmas (Refined)** design in Google Stitch (*Palma Modern* design system).

## Features

- **Home Page (`/`)**: Architectural hero with walk-in availability toggle, Ethos editorial spread, interactive Service Architecture menu, and Silver Lake Studio location & hours.
- **Staff Bios Page (`/staff`)**: Asymmetric 12-column editorial grid featuring grayscale portraits, specialties, available days, direct booking links per barber, and editorial quote section.
- **Booking Page (`/booking`)**: Multi-step appointment flow (Service, Barber, interactive Calendar + live conflict-checked Time Slots, Guest Details, sticky Booking Summary, native `<dialog>` confirmation receipt with reference code, and Visit Our Villa section).
- **Studio CMS (`/admin`)**: Password-protected management dashboard with:
  - **Bookings**: Queue metrics, search & status/barber filters, inline status updates, rescheduling, walk-in/phone booking creation, and deletion.
  - **Services**: Create, edit, reorder, toggle Home Menu visibility, or deactivate services.
  - **Staff Bios**: Manage portraits (with direct local image upload), bios, specialties, editorial card layout, and weekly availability.
  - **Site Content**: Live CMS editing for Hero copy/imagery, Ethos story, Staff headings/quotes, Booking fee & time slots, Hours, Address, Contact, and Location photography.

## Live Preview (GitHub Pages)

- **Preview URL**: https://alvingogo25.github.io/las-palmas-barbershop/
- On GitHub Pages, the app runs as a static export (`npm run build:pages`) where the Booking flow and `/admin` Studio CMS persist changes interactively in browser `localStorage`.
- When running locally with `npm run dev`, the app uses the full-stack Next.js API routes and SQLite database at `data/las-palmas.db`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Studio CMS Access

Visit [http://localhost:3000/admin](http://localhost:3000/admin) (or click the account icon in the top navigation bar):

- **Email**: `admin@laspalmas.la`
- **Password**: `laspalmas-admin`

Configure custom credentials and session secret in `.env.local` (see `.env.example`).
The local SQLite database is automatically created and seeded on first run at `data/las-palmas.db`.
