import { AdminLogin } from "@/components/admin-login";
import { AdminStudio } from "@/components/admin-studio";
import { hasRoleSession } from "@/lib/auth/cookies";
import { readPortfolioIndex } from "@/lib/portfolio/persistence";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const isAdmin = await hasRoleSession("admin");

  if (!isAdmin) {
    return <AdminLogin />;
  }

  return <AdminStudio initialPortfolio={await readPortfolioIndex()} />;
}
