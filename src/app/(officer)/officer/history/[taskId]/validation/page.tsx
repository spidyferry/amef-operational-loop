import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { taskId: string } }) {
  const task = await prisma.humanTask.findUnique({
    where: { id: params.taskId },
    include: { responses: true },
  });
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Task Validation Trace</h1>
      <p>
        {task
          ? `Task ${task.id.slice(0, 8)} has ${task.responses.length} response(s). Qualified Evidence must be assigned separately before validation.`
          : "Task not found."}
      </p>
    </main>
  );
}
