import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import type { Review } from "@/lib/types";

export const dynamic = "force-dynamic";

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
};

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(restaurantId) || restaurantId < 1) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  try {
    const sql = getSql();

    const [restaurant] = await sql`
      SELECT id, name, cuisine, area
      FROM restaurants
      WHERE id = ${restaurantId}
    `;

    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 },
      );
    }

    // The answer is computed fresh from the stored review facts on every request.
    const [stats] = await sql`
      SELECT
        AVG(rating)::float AS "averageRating",
        COUNT(*)::int AS "totalReviews"
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `;

    const [latestRow] = await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
      LIMIT 1
    `;

    const olderRows = (latestRow
      ? await sql`
          SELECT id, rating, comment, created_at
          FROM reviews
          WHERE restaurant_id = ${restaurantId}
            AND id <> ${latestRow.id}
          ORDER BY created_at DESC, id DESC
        `
      : []) as ReviewRow[];

    const averageRating =
      stats.averageRating === null
        ? null
        : Math.round(Number(stats.averageRating) * 10) / 10;
    const totalReviews = Number(stats.totalReviews);
    const averagePercent =
      averageRating === null ? 0 : Math.round((averageRating / 5) * 100);

    // Infographic data is also computed fresh; the frontend only prints it.
    const groupedRatings = await sql`
      SELECT rating AS stars, COUNT(*)::int AS count
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      GROUP BY rating
      ORDER BY rating DESC
    `;

    const countsByStars = new Map(
      groupedRatings.map((row) => [Number(row.stars), Number(row.count)]),
    );

    const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
      const count = countsByStars.get(stars) ?? 0;

      return {
        stars,
        count,
        percentage:
          totalReviews === 0 ? 0 : Math.round((count / totalReviews) * 100),
      };
    });

    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating,
      averagePercent,
      totalReviews,
      ratingBreakdown,
      latestReview: latestRow ? toReview(latestRow as ReviewRow) : null,
      reviews: olderRows.map(toReview),
    });
  } catch (error) {
    console.error("Failed to load restaurant:", error);
    return NextResponse.json(
      { error: "Something went wrong while loading the restaurant." },
      { status: 500 },
    );
  }
}
