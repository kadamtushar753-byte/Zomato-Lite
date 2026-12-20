import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 },
    );
  }

  const { restaurantId, rating, comment } = body as Record<string, unknown>;

  // 1. Rating must be a whole number from 1 to 5.
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 },
    );
  }

  // 2. Comment must contain more than whitespace.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "Comment cannot be empty." },
      { status: 400 },
    );
  }

  // 3. Restaurant ID must be a whole number and must exist in the database.
  if (
    typeof restaurantId !== "number" ||
    !Number.isInteger(restaurantId) ||
    restaurantId < 1
  ) {
    return NextResponse.json(
      { error: "Restaurant ID must be a whole number." },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();

    const [restaurant] = await sql`
      SELECT id FROM restaurants WHERE id = ${restaurantId}
    `;

    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant does not exist." },
        { status: 400 },
      );
    }

    const [review] = await sql`
      INSERT INTO reviews (restaurant_id, rating, comment)
      VALUES (${restaurantId}, ${rating}, ${comment.trim()})
      RETURNING id
    `;

    return NextResponse.json(
      { success: true, reviewId: review.id },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save review:", error);
    return NextResponse.json(
      { error: "Something went wrong while saving the review." },
      { status: 500 },
    );
  }
}
