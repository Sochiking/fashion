import React from "react";
import { HomeClient } from "@/components/HomeClient";
import { fetchHomeBootstrapServer } from "@/lib/server-fetch";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await fetchHomeBootstrapServer();
  return <HomeClient initialData={initialData} />;
}
