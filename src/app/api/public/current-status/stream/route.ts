export async function GET() {
  return new Response(
    'event: status\ndata: {"supported":false,"reason":"Polling endpoint is authoritative in Prompt 17"}\n\n',
    {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    },
  );
}
