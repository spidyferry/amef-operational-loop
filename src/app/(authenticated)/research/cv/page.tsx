import Link from "next/link";
export default function Page() {
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold">Computer Vision Integration</h1>
      <p>
        Model inference is recorded as Observation. It never creates Evidence or
        Estimate directly.
      </p>
      <div className="flex gap-4">
        <Link href="/research/cv/simulator">Frame simulator</Link>
        <Link href="/research/cv/inferences">Inference observations</Link>
      </div>
    </main>
  );
}
