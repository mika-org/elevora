import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAllAdminArticles } from "@/lib/articles-db";
import { getLandingContent } from "@/lib/landing-db";
import { getAllUsers } from "@/lib/users-db";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [articles, users, landingContent] = await Promise.all([
    getAllAdminArticles(),
    getAllUsers(),
    getLandingContent(),
  ]);

  return (
    <AdminDashboard
      initialArticles={articles}
      initialUsers={users}
      initialLandingContent={landingContent}
      admin={{
        id: Number(session.sub),
        name: session.name,
        username: session.username,
        role: session.role,
      }}
    />
  );
}
