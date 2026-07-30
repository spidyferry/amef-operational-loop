import Link from "next/link";
import { prisma } from "@/server/db";
export const dynamic = "force-dynamic";
export default async function Page() {
  const tasks = await prisma.humanTask.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold">Human Tasks</h1>
      <Link className="underline" href="/admin/human-tasks/create">
        Create task
      </Link>
      {tasks.map((t) => (
        <div className="rounded border p-3" key={t.id}>
          {t.taskType} · {t.status} · {t.blindness}
        </div>
      ))}
    </main>
  );
}
