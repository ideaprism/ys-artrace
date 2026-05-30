import { InviteGate } from "@/components/invite-gate";
import { PortfolioShell } from "@/components/portfolio-shell";
import { getAccessRole } from "@/lib/auth/cookies";
import { readPortfolioIndex } from "@/lib/portfolio/persistence";
import { filterPortfolioForRole } from "@/lib/portfolio/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const role = await getAccessRole();

  if (!role) {
    return <InviteGate />;
  }

  const portfolio = filterPortfolioForRole(await readPortfolioIndex(), role);
  return <PortfolioShell initialPortfolio={portfolio} role={role} />;
}
