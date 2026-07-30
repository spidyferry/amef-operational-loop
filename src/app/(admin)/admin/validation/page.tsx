import Link from "next/link";
export default function Page() {
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Validation Administration</h1>
      <p>
        Assign qualified Evidence as Validation References and execute governed
        comparisons through the Validation APIs.
      </p>
      <Link className="underline" href="/research/validation">
        Open validation explorer
      </Link>
    </main>
  );
}
