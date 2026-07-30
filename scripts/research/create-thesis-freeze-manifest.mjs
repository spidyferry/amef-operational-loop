#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = resolve(fileURLToPath(new URL('.', import.meta.url)));
const DEFAULT_REPO_ROOT = resolve(SCRIPT_DIR, '..', '..');

export function sha256File(filePath) {
  const hash = createHash('sha256');
  hash.update(readFileSync(filePath));
  return hash.digest('hex');
}

export function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

export function detectGitCommit(repoRoot) {
  if (process.env.SOURCE_COMMIT?.trim()) {
    return { value: process.env.SOURCE_COMMIT.trim(), source: 'SOURCE_COMMIT' };
  }

  try {
    const value = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return { value, source: 'git' };
  } catch {
    return { value: 'UNAVAILABLE', source: 'unavailable' };
  }
}

export function listMigrationIds(repoRoot) {
  const migrationRoot = join(repoRoot, 'prisma', 'migrations');
  if (!existsSync(migrationRoot)) return [];
  return readdirSync(migrationRoot)
    .filter((entry) => statSync(join(migrationRoot, entry)).isDirectory())
    .sort();
}

export function resolveLatestRun(repoRoot) {
  const researchOutput = join(repoRoot, 'research-output');
  const pointerPath = join(researchOutput, 'latest-successful-run.txt');
  if (!existsSync(pointerPath)) {
    throw new Error(`Missing latest run pointer: ${pointerPath}`);
  }

  const runId = readFileSync(pointerPath, 'utf8').trim();
  if (!runId) throw new Error('latest-successful-run.txt is empty');

  const runDirectory = join(researchOutput, 'runs', runId);
  if (!existsSync(runDirectory)) {
    throw new Error(`Latest run directory does not exist: ${runDirectory}`);
  }

  return { runId, runDirectory, pointerPath };
}

export function buildArtifactManifest({
  repoRoot,
  freezeId,
  frozenAt,
  packageJson,
  thesisMetrics,
  seedManifest,
  sourceCommit,
  copiedFiles,
}) {
  const sourceArchiveSha256 = process.env.SOURCE_ARCHIVE_SHA256?.trim() || null;
  const sourceArchiveName = process.env.SOURCE_ARCHIVE_NAME?.trim() || null;

  return {
    schemaVersion: 1,
    manifestType: 'PARKEASE_THESIS_EVIDENCE_FREEZE',
    freezeId,
    frozenAt,
    timezoneNote: 'frozenAt is UTC; scenario reference times are controlled/simulated research times.',
    artifact: {
      name: 'ParkEase Research Prototype',
      packageName: packageJson.name,
      applicationVersion: packageJson.version,
      sourceCommit: sourceCommit.value,
      sourceCommitResolution: sourceCommit.source,
      sourceArchive: sourceArchiveName
        ? { name: sourceArchiveName, sha256: sourceArchiveSha256 }
        : null,
    },
    environmentEvidence: {
      freezeGeneratorNode: process.version,
      scenarioExecutionEnvironment: 'NOT_RECORDED_IN_EXISTING_RUN_OUTPUT',
      declaredApplicationDependencies: {
        next: packageJson.dependencies?.next ?? null,
        react: packageJson.dependencies?.react ?? null,
        prismaClient: packageJson.dependencies?.['@prisma/client'] ?? null,
        prismaCli: packageJson.devDependencies?.prisma ?? null,
        typescript: packageJson.devDependencies?.typescript ?? null,
      },
    },
    database: {
      schemaPath: 'prisma/schema.prisma',
      migrationIds: listMigrationIds(repoRoot),
    },
    researchBaseline: {
      runnerVersion: thesisMetrics.runnerVersion,
      runLabel: thesisMetrics.runLabel,
      latestSuccessfulRunId: readFileSync(
        join(repoRoot, 'research-output', 'latest-successful-run.txt'),
        'utf8',
      ).trim(),
      runnerGeneratedAt: thesisMetrics.generatedAt,
      configurationFreezeTime: thesisMetrics.configurationFreezeTime,
      scenarioBaseTime: thesisMetrics.cohortBaseTime,
      configurationTimeSemantics:
        'configurationFreezeTime and scenarioBaseTime belong to the controlled scenario timeline, not the wall-clock artifact freeze.',
      tenantId: seedManifest.tenantId,
      facilityId: seedManifest.facilityId,
      zoneId: seedManifest.zoneId,
      zoneVersionId: seedManifest.zoneVersionId,
      scenarioCount: thesisMetrics.scenarioCount,
      episodeCount: thesisMetrics.episodeCount,
      passedEpisodes: thesisMetrics.passedEpisodes,
      failedEpisodes: thesisMetrics.failedEpisodes,
      substantiveEstimateCount: thesisMetrics.substantiveEstimateCount,
      safeAbstentionCount: thesisMetrics.safeAbstentionCount,
      scenarioSuccessRatePercent: thesisMetrics.scenarioSuccessRatePercent,
      traceabilityCompletenessPercent: thesisMetrics.traceabilityCompletenessPercent,
      unavailableRepresentedAsS5Count: thesisMetrics.unavailableRepresentedAsS5Count,
      resultIntegrityHash: thesisMetrics.resultIntegrityHash,
    },
    evaluationScope: {
      parkingZoneCount: 1,
      observationSourceTypes: ['MODEL_GENERATED_CV', 'DIRECT_FIELD_OBSERVATION'],
      scenarioClasses: seedManifest.scenarios.map((scenario) => ({
        code: scenario.code,
        name: scenario.name,
        episodeCount: scenario.episodeCount,
      })),
      claimsExcluded: [
        'production readiness',
        'multi-zone scalability',
        'superiority of estimation accuracy',
        'longitudinal learning performance improvement',
      ],
    },
    evidenceFiles: copiedFiles,
    limitationsAtFreeze: [
      'This freeze captures the existing controlled-scenario runner outputs; it does not represent a new application runtime execution by the manifest generator.',
      'A dedicated prospective Learning demonstration is not included in thesis-metrics.json and must be frozen as a separate milestone before claiming Learning Prospective = Pass.',
      'Full application lint, typecheck, build, database migration, and browser validation are outside this manifest operation and must be reported separately.',
    ],
  };
}

function makeFreezeId(now) {
  const iso = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return process.env.THESIS_FREEZE_ID?.trim() || `thesis-freeze-${iso}`;
}

function writeChecksums(freezeDirectory, relativeFiles) {
  const rows = relativeFiles
    .map((file) => `${sha256File(join(freezeDirectory, file))}  ${file}`)
    .sort();
  writeFileSync(join(freezeDirectory, 'SHA256SUMS.txt'), `${rows.join('\n')}\n`, 'utf8');
}

function writeReadme(freezeDirectory, manifest) {
  const text = `# ParkEase Thesis Evidence Freeze\n\n` +
    `- Freeze ID: \`${manifest.freezeId}\`\n` +
    `- Frozen at (UTC): \`${manifest.frozenAt}\`\n` +
    `- Source commit: \`${manifest.artifact.sourceCommit}\`\n` +
    `- Research run: \`${manifest.researchBaseline.latestSuccessfulRunId}\`\n` +
    `- Episodes: ${manifest.researchBaseline.passedEpisodes}/${manifest.researchBaseline.episodeCount} passed\n` +
    `- Scenario success rate: ${manifest.researchBaseline.scenarioSuccessRatePercent}%\n` +
    `- Traceability completeness: ${manifest.researchBaseline.traceabilityCompletenessPercent}%\n` +
    `- Outcomes: ${manifest.researchBaseline.substantiveEstimateCount} Estimate, ${manifest.researchBaseline.safeAbstentionCount} Safe Abstention\n` +
    `- S5 occurrences: ${manifest.researchBaseline.unavailableRepresentedAsS5Count}\n\n` +
    `This directory is a frozen, checksum-protected evidence package for the controlled-scenario baseline. ` +
    `The scenario timestamps are simulated research times. The wall-clock evidence freeze is recorded separately in \`frozenAt\`.\n\n` +
    `## Important limitation\n\n` +
    `This package prioritizes transparent Operational Loop proof. Prospective Learning is not yet proven by this package. Do not mark the Learning Prospective row in Chapter IV as Pass until a separate Learning evidence record is added and frozen.\n`;
  writeFileSync(join(freezeDirectory, 'README.md'), text, 'utf8');
}

export function createFreeze({ repoRoot = DEFAULT_REPO_ROOT, now = new Date() } = {}) {
  const resolvedRoot = resolve(repoRoot);
  const packageJson = readJson(join(resolvedRoot, 'package.json'));
  const seedManifest = readJson(join(resolvedRoot, 'research-output', 'research-seed-manifest.json'));
  const { runId, runDirectory } = resolveLatestRun(resolvedRoot);
  const thesisMetrics = readJson(join(runDirectory, 'thesis-metrics.json'));

  const requiredRunFiles = [
    'thesis-metrics.json',
    'scenario-summary.csv',
    'scenario-episode-results.csv',
    'scenario-run-results.json',
    'traceability-audit.csv',
    'evidence-evaluation-calculations.csv',
    'episode-fusion-reasoning-results.csv',
    'operational-loop-reasoning-report.md',
  ];
  for (const file of requiredRunFiles) {
    const path = join(runDirectory, file);
    if (!existsSync(path)) throw new Error(`Missing required evidence file: ${path}`);
  }

  const freezeId = makeFreezeId(now);
  const freezeRoot = join(resolvedRoot, 'research-output', 'evaluation-evidence');
  const freezeDirectory = join(freezeRoot, freezeId);
  mkdirSync(freezeRoot, { recursive: true });
  mkdirSync(freezeDirectory, { recursive: false });

  const sourceFiles = [
    ...requiredRunFiles.map((file) => ({ source: join(runDirectory, file), target: file })),
    {
      source: join(resolvedRoot, 'research-output', 'research-seed-manifest.json'),
      target: 'research-seed-manifest.json',
    },
    {
      source: join(resolvedRoot, 'docs', 'OPERATIONAL_LOOP_EXPERIMENT_DESIGN.md'),
      target: 'OPERATIONAL_LOOP_EXPERIMENT_DESIGN.md',
    },
    {
      source: join(resolvedRoot, 'docs', 'METHOD_AND_FORMULA_REGISTRY.md'),
      target: 'METHOD_AND_FORMULA_REGISTRY.md',
    },
    {
      source: join(resolvedRoot, 'research-fixtures', 'operational-loop-scenario-register.csv'),
      target: 'operational-loop-scenario-register.csv',
    },
  ];

  for (const item of sourceFiles) copyFileSync(item.source, join(freezeDirectory, item.target));

  const copiedFiles = sourceFiles.map((item) => ({
    path: item.target,
    sha256: sha256File(join(freezeDirectory, item.target)),
    sourcePath: relative(resolvedRoot, item.source),
  }));

  const manifest = buildArtifactManifest({
    repoRoot: resolvedRoot,
    freezeId,
    frozenAt: now.toISOString(),
    packageJson,
    thesisMetrics,
    seedManifest,
    sourceCommit: detectGitCommit(resolvedRoot),
    copiedFiles,
  });

  writeFileSync(
    join(freezeDirectory, 'artifact-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );
  writeReadme(freezeDirectory, manifest);
  writeChecksums(freezeDirectory, [
    ...sourceFiles.map((item) => item.target),
    'artifact-manifest.json',
    'README.md',
  ]);

  mkdirSync(freezeRoot, { recursive: true });
  writeFileSync(join(freezeRoot, 'latest-freeze.txt'), `${freezeId}\n`, 'utf8');

  return { freezeDirectory, manifest, runId };
}

function isDirectExecution() {
  return process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
}

if (isDirectExecution()) {
  try {
    const { freezeDirectory, manifest } = createFreeze();
    console.log(`Created thesis evidence freeze: ${freezeDirectory}`);
    console.log(
      `Baseline: ${manifest.researchBaseline.passedEpisodes}/${manifest.researchBaseline.episodeCount} episodes passed, ` +
        `${manifest.researchBaseline.traceabilityCompletenessPercent}% traceability.`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
