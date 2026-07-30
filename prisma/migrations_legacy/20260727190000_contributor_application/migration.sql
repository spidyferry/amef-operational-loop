CREATE TABLE "contributor_geofence_assessment" (
  "id" UUID PRIMARY KEY,
  "tenant_id" UUID NOT NULL REFERENCES "tenant"("id"),
  "actor_user_id" UUID NOT NULL REFERENCES "user"("id"),
  "facility_id" UUID REFERENCES "facility"("id"),
  "zone_id" UUID REFERENCES "parking_zone"("id"),
  "observation_id" UUID REFERENCES "observation"("id"),
  "result" TEXT NOT NULL CHECK ("result" IN ('INSIDE','OUTSIDE','NEAR_BOUNDARY','LOCATION_UNAVAILABLE','NOT_ASSESSED')),
  "association_method" TEXT NOT NULL,
  "accuracy_meters" DECIMAL(12,3),
  "distance_to_boundary_m" DECIMAL(12,3),
  "permission_state" TEXT,
  "precision_class" TEXT,
  "evaluated_at" TIMESTAMPTZ(3) NOT NULL,
  "coordinates_retained" BOOLEAN NOT NULL DEFAULT FALSE,
  "limitation_codes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "contributor_geofence_assessment_actor_time_idx" ON "contributor_geofence_assessment"("tenant_id","actor_user_id","evaluated_at");

CREATE TABLE "contributor_safety_assessment" (
  "id" UUID PRIMARY KEY,
  "tenant_id" UUID NOT NULL REFERENCES "tenant"("id"),
  "actor_user_id" UUID NOT NULL REFERENCES "user"("id"),
  "observation_id" UUID REFERENCES "observation"("id"),
  "decision" TEXT NOT NULL CHECK ("decision" IN ('SAFE_TO_REPORT','DEFER_UNTIL_STOPPED','UNSAFE_EXIT','NOT_ASSESSED')),
  "motion_state" TEXT,
  "speed_mps" DECIMAL(10,3),
  "source" TEXT NOT NULL,
  "limitation_codes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "assessed_at" TIMESTAMPTZ(3) NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "contributor_safety_assessment_actor_time_idx" ON "contributor_safety_assessment"("tenant_id","actor_user_id","assessed_at");
