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

    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating,
      totalReviews: Number(stats.totalReviews),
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
