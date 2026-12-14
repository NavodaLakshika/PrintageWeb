import React from "react";
import { getAdminSession } from "@/lib/auth";
import { getHomePageData } from "@/lib/data";
import { AdminClient } from "@/components/admin/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  const { categories, dbConnected } = await getHomePageData();

  return (
    <AdminClient
      initialSession={session}
      categories={categories}
      initialDbConnected={dbConnected}
    />
  );
}

