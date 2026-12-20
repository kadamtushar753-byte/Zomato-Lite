import type { Metadata } from "next";
import { RestaurantView } from "@/components/RestaurantView";

export const metadata: Metadata = {
  title: "Ludhiana Burrito",
};

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <RestaurantView restaurantId={id} />;
}
