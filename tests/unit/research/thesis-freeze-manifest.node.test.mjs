import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import {
  buildArtifactManifest,
  listMigrationIds,
  resolveLatestRun,
  sha256File,
} from '../../../scripts/research/create-thesis-freeze-manifest.mjs';

function fixtureRoot() {
  const root = mkdtempSync(join(tmpdir(), 'parkease-freeze-test-'));
  mkdirSync(join(root, 'prisma', 'migrations', '20260728173831_init_baseline'), { recursive: true });
  mkdirSync(join(root, 'research-output', 'runs', 'RUN-001'), { recursive: true });
  writeFileSync(join(root, 'research-output', 'latest-successful-run.txt'), 'RUN-001\n');
  return root;
}

test('sha256File is deterministic', () => {
  const root = fixtureRoot();
  const file = join(root, 'sample.txt');
  writeFileSync(file, 'AMEF');
  assert.equal(
    sha256File(file),
    'faa602f5c77c9271d5364af3a00f6f79e4a5852b00699a08bd68098ace141858',
  );
});

test('resolveLatestRun follows the explicit successful-run pointer', () => {
  const root = fixtureRoot();
  const resolved = resolveLatestRun(root);
  assert.equal(resolved.runId, 'RUN-001');
  assert.equal(resolved.runDirectory, join(root, 'research-output', 'runs', 'RUN-001'));
});

test('artifact manifest separates wall-clock freeze from controlled scenario time', () => {
  const root = fixtureRoot();
  const manifest = buildArtifactManifest({
    repoRoot: root,
    freezeId: 'FREEZE-001',
    frozenAt: '2026-07-30T15:30:00.000Z',
    packageJson: {
      name: 'parkease-amef',
      version: '0.1.0',
      dependencies: { next: '14.2.35', react: '18.3.1', '@prisma/client': '5.18.0' },
      devDependencies: { prisma: '5.18.0', typescript: '5.5.4' },
    },
    thesisMetrics: {
      runnerVersion: 'runner-v1',
      runLabel: 'minimum-core-lifecycle-v1',
      generatedAt: '2026-07-30T07:28:50.884Z',
      configurationFreezeTime: '2026-07-31T08:00:00.000Z',
      cohortBaseTime: '2026-08-01T08:00:00.000Z',
      scenarioCount: 4,
      episodeCount: 20,
      passedEpisodes: 20,
      failedEpisodes: 0,
      substantiveEstimateCount: 12,
      safeAbstentionCount: 8,
      scenarioSuccessRatePercent: 100,
      traceabilityCompletenessPercent: 100,
      unavailableRepresentedAsS5Count: 0,
      resultIntegrityHash: 'abc123',
    },
    seedManifest: {
      tenantId: 'tenant',
      facilityId: 'facility',
      zoneId: 'zone',
      zoneVersionId: 'zone-version',
      scenarios: [{ code: 'SC-01', name: 'Aligned', episodeCount: 5 }],
    },
    sourceCommit: { value: 'commit', source: 'test' },
    copiedFiles: [],
  });

  assert.equal(manifest.frozenAt, '2026-07-30T15:30:00.000Z');
  assert.equal(manifest.researchBaseline.scenarioBaseTime, '2026-08-01T08:00:00.000Z');
  assert.match(manifest.researchBaseline.configurationTimeSemantics, /controlled scenario timeline/);
  assert.equal(manifest.researchBaseline.unavailableRepresentedAsS5Count, 0);
  assert.deepEqual(listMigrationIds(root), ['20260728173831_init_baseline']);
});
