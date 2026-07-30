import Link from "next/link";
export default function Page() {
  return (
    <main>
      <h1>Knowledge Governance</h1>
      <p>
        Active Knowledge cannot be created directly. Review candidate versions
        or governed imports.
      </p>
      <Link href="/admin/knowledge/review">Review candidates</Link> ·{" "}
      <Link href="/admin/knowledge/imports">Governed imports</Link>
    </main>
  );
}
