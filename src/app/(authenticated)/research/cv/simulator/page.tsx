export default function Page() {
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold">CV Frame Capture Simulator</h1>
      <p>
        Use the Artifact upload APIs, then call{" "}
        <code>POST /api/cv/mock-inference</code> with an available Artifact,
        active deployment, occupied count, and optional confidence.
      </p>
      <div className="rounded border p-4">
        <p>
          This development tool is restricted to Administrator or Researcher.
          Model Confidence is stored as Producer Confidence. Official outcomes
          appear only after Qualification, Evaluation, and Reasoning.
        </p>
      </div>
    </main>
  );
}
