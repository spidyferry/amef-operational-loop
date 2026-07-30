import { prisma } from "@/server/db";
import { FacilityZoneManagementService } from "./management-service";
export const facilityZoneManagementService = new FacilityZoneManagementService(
  prisma,
);
