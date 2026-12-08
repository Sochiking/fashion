import React from "react";
import { ReviewsClient } from "@/components/ReviewsClient";
import { fetchReviewsServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const initialReviews = await fetchReviewsServer();

  return <ReviewsClient initialReviews={initialReviews} />;
}
