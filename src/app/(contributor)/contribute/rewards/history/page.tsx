import { requirePagePermission } from "@/modules/identity/application/page-guard";
import { rewardService } from "@/modules/rewards";
export default async function Page() {
  const c = await requirePagePermission("reward.read.own");
  const [rewards, opportunities, ledger, badges, impact] = await Promise.all([
    rewardService.rewards(c.user.tenantId, c.user.id),
    rewardService.opportunities(c.user.tenantId),
    rewardService.ledger(c.user.tenantId, c.user.id),
    rewardService.badges(c.user.tenantId, c.user.id),
    rewardService.impact(c.user.tenantId, c.user.id),
  ]);
  const points = ledger.reduce((n: any, x: any) => n + Number(x.amount), 0);
  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Rewards & Community Impact</h1>
        <p>
          Rewards recognize useful participation, never agreement with AI,
          majority, officers, Estimates, or Validation.
        </p>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded border p-4">
          <b>{points}</b>
          <p>Points balance</p>
        </article>
        <article className="rounded border p-4">
          <b>{opportunities.length}</b>
          <p>Open opportunities</p>
        </article>
        <article className="rounded border p-4">
          <b>{badges.length}</b>
          <p>Badges</p>
        </article>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Community impact</h2>
        <pre className="overflow-auto rounded border p-3 text-sm">
          {JSON.stringify(impact ?? {}, null, 2)}
        </pre>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Reward history</h2>
        <div className="space-y-2">
          {rewards.map((r: any) => (
            <article key={r.id} className="rounded border p-3">
              <b>
                {Number(r.amount)} {r.unit}
              </b>{" "}
              — {r.reason}
              <div>{r.lifecycle}</div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
