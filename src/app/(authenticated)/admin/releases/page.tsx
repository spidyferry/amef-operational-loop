export default function Page() {
  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Release Baselines</h1>
        <p className="text-sm text-muted-foreground">
          Immutable release composition, gate result, approvals, deployment, and
          rollback history.
        </p>
      </header>
      <section className="rounded-lg border p-4">
        <h2 className="font-medium">Operational controls</h2>
        <p className="mt-2 text-sm">
          This console uses tenant-scoped server APIs. Destructive restore and
          secret operations remain controlled CLI procedures.
        </p>
      </section>
    </main>
  );
}
