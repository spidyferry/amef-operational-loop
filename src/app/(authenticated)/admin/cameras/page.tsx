import Link from "next/link";
import { cameraService } from "@/modules/cameras/application/camera-service";
import { requireAuthenticatedPage } from "@/modules/identity/application/page-guard";
export default async function Page() {
  const u = await requireAuthenticatedPage();
  const cameras = await cameraService.list(u.user.tenantId);
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Camera Management</h1>
      <p>
        Camera credentials are stored as references only; raw passwords are
        never displayed.
      </p>
      <div className="grid gap-4">
        {cameras.map((c) => (
          <Link
            className="rounded border p-4"
            href={`/admin/cameras/${c.id}`}
            key={c.id}
          >
            <b>{c.name}</b>
            <div>
              {c.code} · {c.lifecycle}
            </div>
            <div>
              {c.facility.name} · {c.healthRecords[0]?.status ?? "UNKNOWN"}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
