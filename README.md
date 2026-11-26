# StayOrbit

**StayOrbit** is a full-stack property discovery and accommodation platform built with Node.js, Express.js, MongoDB, Mongoose, and EJS following an MVC architecture. Users can explore curated properties across destinations, filter by travel categories, inspect interactive Mapbox locations, read and post community reviews, and manage their own listings with Cloudinary image storage.

---

## Features

- **Property Discovery & Search:** Responsive homepage featuring a hero search bar, dynamic Popular Destinations, Featured Stays, category-based filtering (`Trending`, `Rooms`, `Iconic Cities`, `Mountains`, `Castles`, `Amazing Pools`, `Camping`, `Farms`, `Arctic`), and an interactive 18% tax-inclusive price toggle.
- **Full Listing CRUD:** Authenticated hosts can create, edit, and delete property listings with server-side Joi validation and custom error handling.
- **Cloud Image Storage (Cloudinary):** Direct image uploads via Multer + `multer-storage-cloudinary` organized in `stayorbit/listings`, including automatic Cloudinary cleanup when a listing image is replaced or deleted.
- **Interactive Maps & Geocoding (Mapbox):** Automatic forward geocoding of listing addresses via `@mapbox/mapbox-sdk` and interactive street maps with custom markers and popups via Mapbox GL JS.
- **Reviews & Ratings:** Authenticated users can submit 1–5 star ratings (`starability`) and comments; review authors can delete their own reviews, and listing deletion cascades to remove associated reviews.
- **Authentication & Authorization:** Session-based authentication using Passport (`passport-local`, `passport-local-mongoose`) backed by MongoDB (`connect-mongo`), flash notifications (`connect-flash`), and strict route middleware (`isLoggedIn`, `isOwner`, `isReviewAuthor`).
- **Responsive Design:** Custom CSS Grid and Bootstrap 5 layout tested across desktop, tablet, and mobile viewports.

---

## Technologies Used

- **Backend:** Node.js (`24.x`), Express.js (`^5.2.1`), Mongoose (`^9.10.2`), MongoDB
- **Templating & Frontend:** EJS, `ejs-mate`, Bootstrap 5, Custom CSS3 (`Plus Jakarta Sans`), Font Awesome, Vanilla JavaScript
- **Authentication & Sessions:** Passport.js, `passport-local`, `passport-local-mongoose`, `express-session`, `connect-mongo`, `connect-flash`
- **Validation & Utilities:** Joi, `method-override`, `dotenv`
- **Cloud Services:** Cloudinary (`cloudinary`, `multer`, `multer-storage-cloudinary`), Mapbox (`@mapbox/mapbox-sdk`, Mapbox GL JS)

---

## Installation and Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ / v24 recommended)
- [MongoDB](https://www.mongodb.com/) (MongoDB Atlas cluster or local MongoDB server)
- [Cloudinary](https://cloudinary.com/) account
- [Mapbox](https://www.mapbox.com/) public access token

### Steps

1. **Clone the repository:**

   ```bash
   git clone https://github.com/SamraddhiJoshi/StayOrbit.git
   cd StayOrbit
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   Copy `.env.example` to `.env` and fill in your credentials:

   ```bash
   cp .env.example .env
   ```

4. **Seed sample property listings (optional):**

   Populate the database idempotently with 20 curated properties across India:

   ```bash
   node init/seedListings.js
   ```

   If you also want a predictable password for the `stayorbit_host` demo account, set `SEED_HOST_PASSWORD` in `.env` and run:

   ```bash
   node init/resetHostPassword.js
   ```

5. **Start the application:**

   ```bash
   npm start
   ```

   Open `http://localhost:8080` in your browser.

---

## Environment Variables

Create a `.env` file in the root directory (excluded by `.gitignore`) with the following variables:

| Variable | Required | Description |
|---|---|---|
| `ATLASDB_URL` | Yes | MongoDB connection string (Atlas URI or local MongoDB URL) |
| `SECRET` | Yes | Secret key used for Express session signing and `MongoStore` encryption |
| `MAP_TOKEN` | Yes | Mapbox public access token (`pk....`) for geocoding and interactive maps |
| `CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUD_API_KEY` | Yes | Cloudinary API key |
| `CLOUD_API_SECRET` | Yes | Cloudinary API secret |
| `SEED_HOST_PASSWORD` | Optional | Password applied to `stayorbit_host` when running `init/resetHostPassword.js` |
| `PORT` | Optional | Server port (defaults to `8080`) |

---

## Project Structure

```text
StayOrbit/
├── app.js                      # Express app entry point, session/Passport config, routes, error handling
├── cloudConfig.js              # Cloudinary & Multer storage configuration (stayorbit/listings)
├── middleware.js               # Auth, ownership, review-author, and Joi validation middleware
├── schema.js                   # Joi validation schemas for listings and reviews
├── package.json                # Project metadata, scripts, and dependencies
├── .env.example                # Environment variable template (safe to commit)
├── .gitignore                  # Excludes node_modules, .env, logs, and credentials
├── controllers/
│   ├── listings.js             # Listing index/search/filter, CRUD, geocoding, Cloudinary cleanup
│   ├── reviews.js              # Review creation and deletion
│   └── users.js                # Signup, login, and logout handlers
├── models/
│   ├── listing.js              # Listing Mongoose schema (with GeoJSON geometry & cascade review delete)
│   ├── review.js               # Review Mongoose schema
│   └── user.js                 # User Mongoose schema with passport-local-mongoose
├── routes/
│   ├── listing.js              # /listings routes
│   ├── review.js               # /listings/:id/reviews routes
│   └── user.js                 # /signup, /login, /logout routes
├── init/
│   ├── data.js                 # Legacy sample data reference
│   ├── index.js                # Legacy standalone initializer
│   ├── seedListings.js         # Idempotent seeding script (20 Cloudinary-hosted StayOrbit listings)
│   └── resetHostPassword.js    # One-time password reset script for stayorbit_host
├── public/
│   ├── css/
│   │   ├── rating.css          # Starability star rating styles
│   │   └── style.css           # StayOrbit design system & responsive styles
│   ├── images/
│   │   └── placeholder-property.svg  # Graceful fallback image on load error
│   └── js/
│       ├── map.js              # Mapbox GL JS map initialization & responsive resize
│       └── script.js           # Form validation, tax toggle, and image upload preview
├── utils/
│   ├── ExpressError.js         # Custom HTTP error class
│   └── wrapAsync.js            # Async route wrapper
└── views/
    ├── layouts/boilerplate.ejs # Main HTML shell
    ├── includes/               # navbar, footer, flash alerts, reusable listing-card partial
    ├── listings/               # index, show, new, edit, error templates
    ├── pages/                  # about, privacy, terms informational pages
    └── users/                  # login and signup templates
```

---

## Screenshots

- *Homepage Discovery & Category Filters* — Add screenshot after capturing your live deployment view.
- *Property Details & Mapbox Location View* — Add screenshot after capturing a listing detail page.
- *Create / Edit Listing Form* — Add screenshot after capturing host listing management.

---

## Live Deployment Link

- **Live URL:** *Pending deployment (add your Render / Railway / Vercel / Fly.io deployment URL here once hosted).*
