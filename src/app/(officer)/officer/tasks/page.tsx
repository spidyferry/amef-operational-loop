import Link from "next/link";
import { prisma } from "@/server/db";
export const dynamic = "force-dynamic";
export default async function Page() {
  const tasks = await prisma.humanTask.findMany({
    include: { assignments: true },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    take: 50,
  });
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Officer Tasks</h1>
      <div className="grid gap-3">
        {tasks.length ? (
          tasks.map((t) => (
            <Link
              className="rounded border p-4"
              href={`/officer/tasks/${t.id}`}
              key={t.id}
            >
              <b>{t.taskType}</b>
              <div>
                Status: {t.status} · Priority {t.priority}
              </div>
              <div>Blindness: {t.blindness}</div>
            </Link>
          ))
        ) : (
          <p>No assigned tasks.</p>
        )}
      </div>
    </main>
  );
}
