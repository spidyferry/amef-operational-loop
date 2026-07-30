import { prisma } from "../src/lib/prisma";
import { operationalService } from "../src/modules/operational";
import { PublicationService } from "../src/modules/publication/application";
import { quarantineService } from "../src/modules/quarantine";
import { rewardService } from "../src/modules/rewards";
import { learningService } from "../src/modules/learning";
import {
  replayService,
  auditIntegrityService,
} from "../src/modules/traceability";
import { analyticsService } from "../src/modules/analytics";
import { conformanceService } from "../src/modules/conformance";

const publicationService = new PublicationService(prisma);

const workerId = process.env.WORKER_ID ?? `worker-${process.pid}`;

const poll = Number(process.env.WORKER_POLL_MS ?? 15_000);

async function findSystemActor() {
  return prisma.user
    .findFirst({
      where: {
        status: "ACTIVE",
        userRoles: {
          some: {
            role: {
              name: "SYSTEM_SERVICE",
            },
          },
        },
      },
      select: {
        id: true,
      },
    })
    .catch(() => null);
}

async function runTenantJobs(actorId: string) {
  await learningService.runPending(actorId);

  const tenants = await prisma.tenant.findMany({
    select: {
      id: true,
    },
  });

  for (const tenant of tenants) {
    await replayService.runPending(tenant.id).catch(() => undefined);

    await auditIntegrityService.verify(tenant.id).catch(() => undefined);

    await analyticsService.runPending(tenant.id).catch(() => undefined);

    await conformanceService.runPending(tenant.id).catch(() => undefined);
  }
}

async function processParkingZones() {
  const zones = await prisma.parkingZone.findMany({
    where: {
      lifecycleStatus: "ACTIVE",
      facility: {
        is: {
          lifecycleStatus: "ACTIVE",
        },
      },
    },
    include: {
      facility: true,
    },
  });

  for (const zone of zones) {
    try {
      const window = await operationalService.openWindow(
        zone.id,
        zone.facility.tenantId,
        new Date(Date.now() - 60_000),
      );

      if (window.windowEnd <= new Date() && window.status !== "CLOSED") {
        const actor = await prisma.user.findFirst({
          where: {
            tenantId: zone.facility.tenantId,
            status: "ACTIVE",
          },
          select: {
            id: true,
          },
        });

        if (actor) {
          await operationalService.runWindow(
            window.id,
            zone.facility.tenantId,
            actor.id,
            "SCHEDULED",
          );
        }
      }
    } catch (error) {
      console.error("Worker zone processing failed", zone.id, error);
    }
  }
}

async function tick() {
  await publicationService.consumePending();
  await quarantineService.consumePending();
  await rewardService.consumePending();

  const systemActor = await findSystemActor();

  if (systemActor) {
    await runTenantJobs(systemActor.id);
  }

  await prisma.workerHeartbeat.upsert({
    where: {
      workerId,
    },
    update: {
      status: "RUNNING",
      lastSeenAt: new Date(),
      details: {
        pollMs: poll,
      },
    },
    create: {
      workerId,
      status: "RUNNING",
      version: "operational-worker-v1",
      lastSeenAt: new Date(),
      details: {
        pollMs: poll,
      },
    },
  });

  await processParkingZones();
}

async function main() {
  for (;;) {
    await tick().catch((error) => {
      console.error("Operational worker tick failed", error);
    });

    await new Promise<void>((resolve) => {
      setTimeout(resolve, poll);
    });
  }
}

main()
  .catch((error) => {
    console.error("Operational worker failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// Prompt 27 snapshot consumer is invoked by the dataset worker adapter when enabled.
