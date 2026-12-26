# Zomato Lite

A small, complete product for **Ludhiana Burrito** (Indian, Sector 32). People can do exactly two things:

1. Write a review at `/review/1`.
2. Read the restaurant page with all its reviews at `/restaurant/1`.

The root URL `/` redirects to `/restaurant/1`.

## How it fits together

- **Frontend** — Next.js App Router pages and client components. It calls the APIs and renders the response. It performs no rating calculations and no sorting.
- **Backend** — Two route handlers under `app/api/`. They validate input and calculate answers from stored facts.
- **Database** — Neon Postgres with two tables: `restaurants` and `reviews`. There is no `average_rating` column and no `latest_review` column. Averages and newest-review selection are computed on every `GET`.
- **Stack** — Next.js 15, TypeScript, Tailwind CSS, `@neondatabase/serverless`, raw SQL.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
# Add DATABASE_URL to .env.local
npm run db:setup
npm run dev
```

Open http://localhost:3000/restaurant/1.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run db:setup` | Recreate the two tables and insert Ludhiana Burrito with three seed reviews |

`db:setup` drops and recreates both tables, so only run it when you want a clean seed.

## APIs

### `POST /api/reviews`

Request:

```json
{ "restaurantId": 1, "rating": 4, "comment": "Good, but slow service" }
```

Validates in order: rating is a whole number from 1 to 5, comment is non-empty after trimming, and the restaurant exists. Invalid input returns `400` with `{ "error": "..." }`.

Success returns `201`:

```json
{ "success": true, "reviewId": 4 }
```

### `GET /api/restaurants/[id]`

Returns `404` if the restaurant does not exist. Otherwise:

```json
{
  "name": "Ludhiana Burrito",
  "cuisine": "Indian",
  "area": "Sector 32",
  "averageRating": 4.3,
  "averagePercent": 86,
  "totalReviews": 3,
  "ratingBreakdown": [
    { "stars": 5, "count": 1, "percentage": 33 },
    { "stars": 4, "count": 2, "percentage": 67 },
    { "stars": 3, "count": 0, "percentage": 0 },
    { "stars": 2, "count": 0, "percentage": 0 },
    { "stars": 1, "count": 0, "percentage": 0 }
  ],
  "latestReview": { "id": 3, "rating": 4, "comment": "Solid. Would repeat.", "createdAt": "..." },
  "reviews": [
    { "id": 2, "rating": 4, "comment": "Good, but slow service", "createdAt": "..." },
    { "id": 1, "rating": 5, "comment": "Paneer burrito is unreal", "createdAt": "..." }
  ]
}
```

`reviews` excludes the latest review so the page never prints it twice. `averagePercent` is the rounded share of a perfect 5-star score (for the score ring), and `ratingBreakdown` lists every star level from 5 down to 1 with its count and rounded percentage of all reviews. Both are computed fresh from the stored reviews on every request — nothing extra is stored in the database.

With no reviews, the response has `averageRating: null`, `averagePercent: 0`, `totalReviews: 0`, `ratingBreakdown` with zero counts and percentages, `latestReview: null`, and `reviews: []`.

## Environment

`.env.local` (ignored by Git) must contain:

```text
DATABASE_URL=postgresql://...
```

Add the same key in the Vercel project settings before deploying.

## Design & photo credits

The interface uses a warm editorial palette, Fraunces for display type, Geist for body copy, and backend-supplied numbers for the rating ring and star-mix bars.

Food photography is stored locally in `public/images/` and credited on the page footer:

- `burrito-hero.jpg` — [“Burrito al pastor - Bacalar QR.jpg”](https://commons.wikimedia.org/wiki/File:Burrito_al_pastor_-_Bacalar_QR.jpg) by Bernard DUPONT, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- `burrito-detail.jpg` — [“Kolkata Rolls.jpg”](https://commons.wikimedia.org/wiki/File:Kolkata_Rolls.jpg) by Satyajit Dhawale (Satyajit888), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
