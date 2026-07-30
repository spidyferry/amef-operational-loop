import { auditIntegrityService } from "@/modules/traceability";
import { requirePagePermission } from "@/modules/identity/application/page-guard";
export default async function Page() {
  const c = await requirePagePermission("audit.verify"),
    x = await auditIntegrityService.verify(c.user.tenantId);
  return (
    <main>
      <h1>Audit Integrity</h1>
      <p>
        Status: <strong>{x.status}</strong>
      </p>
      <p>Checked links: {x.checked}</p>
      <pre>{JSON.stringify(x.issues, null, 2)}</pre>
      <p>This is a tamper-evident hash chain, not a blockchain.</p>
    </main>
  );
}
