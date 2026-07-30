export default function Page() {
  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Release Detail</h1>
        <p className="text-sm text-muted-foreground">
          Release components, integrity hashes, gate evidence, approvals, and
          deployments.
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
