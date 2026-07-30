import { requirePagePermission } from "@/modules/identity/application/page-guard";
import { rewardService } from "@/modules/rewards";
export default async function Page() {
  const c = await requirePagePermission("reward.manage");
  const [rewards, policies] = await Promise.all([
    rewardService.rewards(c.user.tenantId),
    rewardService.policies(c.user.tenantId),
  ]);
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Reward Administration</h1>
      <p>
        Reward is an external workflow. It has no evidential, reasoning,
        validation, or knowledge effect.
      </p>
      <section>
        <h2 className="text-xl font-semibold">Policies</h2>
        <pre className="rounded border p-3 text-xs overflow-auto">
          {JSON.stringify(policies, null, 2)}
        </pre>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Review queue</h2>
        {rewards.map((r: any) => (
          <article key={r.id} className="rounded border p-3 my-2">
            {r.lifecycle} · {Number(r.amount)} {r.unit} · {r.reason}
          </article>
        ))}
      </section>
    </main>
  );
}
