export default function Page() {
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Create Human Task</h1>
      <p>
        Create tasks through POST /api/human-tasks. Assignment, scope,
        blindness, priority, and expiry are server-authoritative.
      </p>
    </main>
  );
}
