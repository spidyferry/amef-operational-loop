import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page() {
  const c = await requirePagePermission("audit.read"),
    events = await prisma.auditEvent.findMany({
      where: { tenantId: c.user.tenantId },
      orderBy: { occurredAt: "desc" },
      take: 100,
    });
  return (
    <main>
      <h1>Append-Oriented Audit</h1>
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Action</th>
            <th>Resource</th>
            <th>Correlation</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <td>{e.occurredAt.toLocaleString()}</td>
              <td>{e.action}</td>
              <td>
                {e.resourceType}:{e.resourceId}
              </td>
              <td>{e.correlationId ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
