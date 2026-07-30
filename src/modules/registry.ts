export type AmefProcess =
  "Qualification" | "Evaluation" | "Reasoning" | "Learning";
export type FoundationalRepresentation =
  "Observation" | "Evidence" | "Estimate" | "Knowledge";

export type ModuleImplementationStatus =
  "placeholder" | "in_progress" | "completed";

export interface ModuleRegistryEntry {
  name: string;
  responsibility: string;
  ownedRecords: string[];
  processes: AmefProcess[];
  foundationalRepresentations: FoundationalRepresentation[];
  publicApi: string[];
  dependencies: string[];
  implementationStatus: ModuleImplementationStatus;
}

export const MODULE_REGISTRY: readonly ModuleRegistryEntry[] = [
  {
    name: "identity",
    responsibility: "User authentication and identity management",
    ownedRecords: ["User", "Session"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["signIn", "signOut", "getCurrentUser"],
    dependencies: [],
    implementationStatus: "placeholder",
  },
  {
    name: "tenancy",
    responsibility: "Multi-tenant isolation and tenant lifecycle",
    ownedRecords: ["Tenant"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createTenant", "getTenant"],
    dependencies: [],
    implementationStatus: "placeholder",
  },
  {
    name: "facilities",
    responsibility: "Parking facility management",
    ownedRecords: ["Facility"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createFacility", "getFacility", "listFacilities"],
    dependencies: ["tenancy"],
    implementationStatus: "placeholder",
  },
  {
    name: "zones",
    responsibility: "Parking zone and zone version management",
    ownedRecords: ["ParkingZone", "ZoneVersion", "Capacity"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createZone", "getZone", "listZones"],
    dependencies: ["facilities"],
    implementationStatus: "placeholder",
  },
  {
    name: "configuration",
    responsibility: "System configuration versioning and configuration bundles",
    ownedRecords: ["ConfigurationVersion", "ConfigurationBundle"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createConfigurationVersion", "approveConfigurationVersion"],
    dependencies: [],
    implementationStatus: "placeholder",
  },
  {
    name: "artifacts",
    responsibility: "Artifact storage management via MinIO",
    ownedRecords: ["ArtifactRef"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["storeArtifact", "getArtifactUrl"],
    dependencies: [],
    implementationStatus: "placeholder",
  },
  {
    name: "producers",
    responsibility: "Producer registration and confidence tracking",
    ownedRecords: ["Producer"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["registerProducer", "getProducer"],
    dependencies: [],
    implementationStatus: "placeholder",
  },
  {
    name: "observations",
    responsibility: "Observation intake, correction, and withdrawal",
    ownedRecords: ["Observation", "ObservationClaim"],
    processes: [],
    foundationalRepresentations: ["Observation"],
    publicApi: [
      "submitObservation",
      "correctObservation",
      "withdrawObservation",
    ],
    dependencies: ["producers", "zones"],
    implementationStatus: "placeholder",
  },
  {
    name: "qualification",
    responsibility:
      "Qualification process — checks if Observation qualifies for Evidence",
    ownedRecords: ["QualificationRecord"],
    processes: ["Qualification"],
    foundationalRepresentations: [],
    publicApi: ["qualify"],
    dependencies: ["observations"],
    implementationStatus: "placeholder",
  },
  {
    name: "evidence",
    responsibility:
      "Evidence lifecycle management — only from successful Qualification",
    ownedRecords: ["Evidence"],
    processes: [],
    foundationalRepresentations: ["Evidence"],
    publicApi: ["getEvidence", "listEvidence"],
    dependencies: ["qualification"],
    implementationStatus: "placeholder",
  },
  {
    name: "evaluation",
    responsibility: "Evaluation process — context-specific Evidence evaluation",
    ownedRecords: ["EvaluationResult", "EvaluationContext"],
    processes: ["Evaluation"],
    foundationalRepresentations: [],
    publicApi: ["evaluate", "getEvaluationResult"],
    dependencies: ["evidence"],
    implementationStatus: "placeholder",
  },
  {
    name: "reasoning",
    responsibility:
      "Reasoning process — frozen basis, sufficiency, produces Estimate or Safe Abstention",
    ownedRecords: [
      "ReasoningEpisode",
      "SufficiencyResult",
      "EffectiveContribution",
    ],
    processes: ["Reasoning"],
    foundationalRepresentations: [],
    publicApi: ["startEpisode", "completeEpisode"],
    dependencies: ["evaluation", "configuration", "knowledge"],
    implementationStatus: "placeholder",
  },
  {
    name: "outcomes",
    responsibility: "Estimate and Safe Abstention record management",
    ownedRecords: ["Estimate"],
    processes: [],
    foundationalRepresentations: ["Estimate"],
    publicApi: ["getEstimate", "listEstimates"],
    dependencies: ["reasoning"],
    implementationStatus: "placeholder",
  },
  {
    name: "publication",
    responsibility:
      "Publication of outcomes — no hidden fusion or hidden Reasoning",
    ownedRecords: ["PublicationRecord"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["publishOutcome"],
    dependencies: ["outcomes"],
    implementationStatus: "placeholder",
  },
  {
    name: "human-tasks",
    responsibility: "Human-in-the-loop task management — external workflow",
    ownedRecords: ["HumanTask", "HumanResponse"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createTask", "submitResponse"],
    dependencies: ["observations"],
    implementationStatus: "placeholder",
  },
  {
    name: "validation",
    responsibility:
      "Validation reference management — external workflow, no silent re-computation",
    ownedRecords: ["ValidationReference"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createValidationReference"],
    dependencies: ["outcomes"],
    implementationStatus: "placeholder",
  },
  {
    name: "quarantine",
    responsibility:
      "Quarantine case management — external workflow, no historical alteration",
    ownedRecords: ["QuarantineCase"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: [
      "quarantineEvidence",
      "quarantineEstimate",
      "releaseQuarantine",
    ],
    dependencies: ["evidence", "outcomes"],
    implementationStatus: "placeholder",
  },
  {
    name: "rewards",
    responsibility: "Reward record management — no reward-for-agreement",
    ownedRecords: ["RewardRecord"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createReward"],
    dependencies: ["producers"],
    implementationStatus: "placeholder",
  },
  {
    name: "learning",
    responsibility: "Learning process — produces or updates Knowledge",
    ownedRecords: ["LearningEpisode"],
    processes: ["Learning"],
    foundationalRepresentations: [],
    publicApi: ["startLearningEpisode", "completeLearningEpisode"],
    dependencies: ["evidence", "outcomes", "knowledge"],
    implementationStatus: "placeholder",
  },
  {
    name: "knowledge",
    responsibility: "Knowledge item and version management",
    ownedRecords: ["KnowledgeItem", "KnowledgeVersion"],
    processes: [],
    foundationalRepresentations: ["Knowledge"],
    publicApi: [
      "createKnowledgeVersion",
      "approveKnowledgeVersion",
      "getKnowledge",
    ],
    dependencies: ["learning"],
    implementationStatus: "placeholder",
  },
  {
    name: "datasets",
    responsibility: "Dataset version management for training and analysis",
    ownedRecords: ["DatasetVersion"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["createDatasetVersion", "getDatasetVersion"],
    dependencies: ["evidence", "outcomes"],
    implementationStatus: "placeholder",
  },
  {
    name: "models",
    responsibility:
      "Model version management — model inference re-enters as Observation",
    ownedRecords: ["ModelVersion"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["registerModelVersion", "getModelVersion"],
    dependencies: ["datasets"],
    implementationStatus: "placeholder",
  },
  {
    name: "traceability",
    responsibility: "End-to-end traceability of outcomes to all source records",
    ownedRecords: ["TraceabilityLink"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["traceOutcome", "getTraceabilityGraph"],
    dependencies: [
      "observations",
      "evidence",
      "evaluation",
      "reasoning",
      "outcomes",
    ],
    implementationStatus: "placeholder",
  },
  {
    name: "audit",
    responsibility: "Audit event recording for privileged actions",
    ownedRecords: ["AuditEvent"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["recordAuditEvent", "queryAuditEvents"],
    dependencies: [],
    implementationStatus: "placeholder",
  },
  {
    name: "conformance",
    responsibility:
      "Idempotency, outbox coordination, and architectural conformance",
    ownedRecords: ["IdempotencyRecord"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: ["beginIdempotentOperation", "completeIdempotentOperation"],
    dependencies: [],
    implementationStatus: "in_progress",
  },
  {
    name: "outbox",
    responsibility: "Transactional outbox event infrastructure",
    ownedRecords: ["OutboxEvent"],
    processes: [],
    foundationalRepresentations: [],
    publicApi: [
      "createOutboxEvent",
      "readPendingEvents",
      "markPublished",
      "markFailed",
    ],
    dependencies: [],
    implementationStatus: "in_progress",
  },
] as const;

export const AMEF_PROCESSES: readonly AmefProcess[] = [
  "Qualification",
  "Evaluation",
  "Reasoning",
  "Learning",
];

export const FOUNDATIONAL_REPRESENTATIONS: readonly FoundationalRepresentation[] =
  ["Observation", "Evidence", "Estimate", "Knowledge"];

export function getModuleByName(name: string): ModuleRegistryEntry | undefined {
  return MODULE_REGISTRY.find((m) => m.name === name);
}

export function getModulesByProcess(
  process: AmefProcess,
): ModuleRegistryEntry[] {
  return MODULE_REGISTRY.filter((m) => m.processes.includes(process));
}

export function getModulesByRepresentation(
  rep: FoundationalRepresentation,
): ModuleRegistryEntry[] {
  return MODULE_REGISTRY.filter((m) =>
    m.foundationalRepresentations.includes(rep),
  );
}
