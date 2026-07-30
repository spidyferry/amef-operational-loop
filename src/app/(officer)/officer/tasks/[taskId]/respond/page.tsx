"use client";
import { useState } from "react";
export default function Page({ params }: { params: { taskId: string } }) {
  const [state, setState] = useState("S2");
  const [message, setMessage] = useState("");
  async function submit() {
    const r = await fetch(`/api/human-tasks/${params.taskId}/respond`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        candidateState: state,
        representedTime: new Date().toISOString(),
        coverage: 1,
      }),
    });
    setMessage(
      r.ok
        ? "Response submitted as an Observation. Qualification may run later."
        : "Submission failed.",
    );
  }
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Field Response</h1>
      <label>
        Candidate State
        <select value={state} onChange={(e) => setState(e.target.value)}>
          <option>S1</option>
          <option>S2</option>
          <option>S3</option>
          <option>S4</option>
        </select>
      </label>
      <button className="rounded border p-2" onClick={submit}>
        Submit safely
      </button>
      <button
        className="rounded border p-2"
        onClick={() =>
          fetch(`/api/human-tasks/${params.taskId}/decline-unsafe`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ reasonCategory: "UNSAFE_LOCATION" }),
          }).then(() => setMessage("Declined unsafe without penalty."))
        }
      >
        Decline Unsafe
      </button>
      <p>{message}</p>
    </main>
  );
}
