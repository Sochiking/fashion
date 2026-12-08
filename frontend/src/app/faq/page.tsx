import React from "react";
import { FaqClient } from "@/components/FaqClient";
import { fetchFaqsServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const initialFaqs = await fetchFaqsServer();

  return <FaqClient initialFaqs={initialFaqs} />;
}
