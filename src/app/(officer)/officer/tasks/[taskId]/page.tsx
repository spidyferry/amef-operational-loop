import Link from "next/link";
import { prisma } from "@/server/db";
export default async function Page({ params }: { params: { taskId: string } }) {
  const t = await prisma.humanTask.findUnique({
    where: { id: params.taskId },
    include: { instructions: true, responses: true, transitions: true },
  });
  if (!t) return <p>Task not found.</p>;
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold">{t.taskType}</h1>
      <p>
        Status {t.status} · {t.blindness}
      </p>
      <ul>
        {t.instructions.map((i) => (
          <li key={i.id}>
            {i.sequence}. {i.instruction}
          </li>
        ))}
      </ul>
      <div className="flex gap-3">
        <Link className="underline" href={`/officer/tasks/${t.id}/respond`}>
          Respond
        </Link>
        {t.taskType === "FRAME_ANNOTATION" && (
          <Link className="underline" href={`/officer/tasks/${t.id}/annotate`}>
            Annotate frame
          </Link>
        )}
      </div>
      <p className="text-sm">
        Cannot Observe and Decline Unsafe are valid outcomes and do not imply a
        penalty.
      </p>
    </main>
  );
}
