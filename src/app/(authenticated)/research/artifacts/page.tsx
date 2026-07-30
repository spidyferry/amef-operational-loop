import { prisma } from "@/server/db";
import { requireAuthenticatedPage } from "@/modules/identity/application/page-guard";
import Link from "next/link";
export default async function Page() {
  const u = await requireAuthenticatedPage();
  const rows = await prisma.artifact.findMany({
    where: { tenantId: u.user.tenantId },
    include: { versions: true, camera: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold">Artifact Explorer</h1>
      <p>
        Raw objects remain private. Preview and download require short-lived
        authorized links.
      </p>
      {rows.map((a) => (
        <Link
          className="block rounded border p-4"
          href={`/research/artifacts/${a.id}`}
          key={a.id}
        >
          {a.id.slice(0, 8)} · {a.privacyClass} ·{" "}
          {a.versions[0]?.availability ?? "PENDING"}
        </Link>
      ))}
    </main>
  );
}
