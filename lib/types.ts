export type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

export type RatingBreakdownItem = {
  stars: number;
  count: number;
  percentage: number;
};

export type RestaurantPageData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  averagePercent: number;
  totalReviews: number;
  ratingBreakdown: RatingBreakdownItem[];
  latestReview: Review | null;
  reviews: Review[];
};
