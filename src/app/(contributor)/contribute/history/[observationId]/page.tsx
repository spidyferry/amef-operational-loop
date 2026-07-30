"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export default function Detail() {
  const { observationId } = useParams<{ observationId: string }>();
  const router = useRouter();
  const [o, setO] = useState<any>();
  const [error, setError] = useState("");
  const [correctedState, setCorrectedState] = useState("S2");
  useEffect(() => {
    fetch(`/api/contributor/observations/${observationId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setO(d.observation);
      })
      .catch((e) => setError(e.message));
  }, [observationId]);
  async function correct() {
    const target = o.targets?.[0];
    const payload = {
      reasonCode: "CONTRIBUTOR_CORRECTION",
      correctedFieldMapping: { candidateState: "claims[0]" },
      observation: {
        producerId: o.producerId,
        producerRegistrationId: o.producerRegistrationId,
        observationMode: "CORRECTION",
        schemaVersion: o.schemaVersion,
        originalRepresentation: { correctionOf: o.id },
        facilityId: target?.facilityId,
        zoneId: target?.zoneId,
        representedTime: new Date().toISOString(),
        representedTimePrecision: "SECOND",
        submittedTime: new Date().toISOString(),
        purposeHints: o.purposeHints ?? [],
        artifactIds: [],
        claims: [
          {
            type: "CANDIDATE_STATE",
            originalValue: correctedState,
            normalizedValue: correctedState,
            provenance: { source: "CONTRIBUTOR_CORRECTION" },
          },
        ],
      },
    };
    const r = await fetch(`/api/observations/${observationId}/corrections`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "idempotency-key": crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
    });
    const d = await r.json();
    if (!r.ok) setError(d.error);
    else router.push(`/contribute/history/${d.observation.id}`);
  }
  async function withdraw() {
    const r = await fetch(`/api/observations/${observationId}/withdrawals`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "idempotency-key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        reasonCode: "CONTRIBUTOR_WITHDRAWAL",
        notes: "Withdrawn from contributor history",
      }),
    });
    if (r.ok) router.refresh();
    else setError((await r.json()).error);
  }
  return (
    <div>
      <PageHeader
        title="Observation Detail"
        description="Original Observation tetap historis setelah correction atau withdrawal."
      />
      {error && <p className="text-destructive">{error}</p>}
      {o && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{o.observationMode}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>ID: {o.id}</p>
              <p>
                Represented:{" "}
                {new Date(o.representedTime).toLocaleString("id-ID")}
              </p>
              <p>
                Submitted: {new Date(o.submittedTime).toLocaleString("id-ID")}
              </p>
              <p>
                Recorded: {new Date(o.recordedTime).toLocaleString("id-ID")}
              </p>
              <p>Lifecycle: {o.lifecycle}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Claims</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {o.claims.map((c: any) => (
                <pre
                  key={c.id}
                  className="overflow-auto rounded bg-muted p-2 text-xs"
                >
                  {JSON.stringify(
                    {
                      type: c.claimType,
                      value: c.normalizedValue ?? c.originalValue,
                      unit: c.unit,
                    },
                    null,
                    2,
                  )}
                </pre>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>History actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                Correction membuat Observation baru; original tetap historis.
              </p>
              <div className="flex gap-2">
                <select
                  className="rounded border p-2"
                  value={correctedState}
                  onChange={(e) => setCorrectedState(e.target.value)}
                >
                  <option>S1</option>
                  <option>S2</option>
                  <option>S3</option>
                  <option>S4</option>
                </select>
                <button onClick={correct} className="rounded border px-3 py-2">
                  Submit state correction
                </button>
              </div>
              <button
                onClick={withdraw}
                className="rounded border px-3 py-2"
                disabled={o.lifecycle === "WITHDRAWN"}
              >
                Withdraw eligible report
              </button>
              {o.withdrawals?.map((w: any) => (
                <p key={w.id}>Withdrawn: {w.reasonCode}</p>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
