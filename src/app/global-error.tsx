"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CircleAlert } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <main className="flex min-h-screen items-center justify-center bg-background px-4">
          <Card className="w-full max-w-md">
            <CardContent className="pt-6 text-center">
              <CircleAlert className="mx-auto mb-4 h-12 w-12 text-error" />
              <h1 className="mb-2 text-lg font-semibold text-foreground">
                Something went wrong
              </h1>
              <p className="mb-4 text-sm text-muted-foreground">
                An unexpected error occurred. Please try again.
                {process.env.NODE_ENV !== "production" && (
                  <span className="mt-2 block font-mono text-xs text-muted-foreground">
                    {error.message}
                  </span>
                )}
              </p>
              <Button onClick={reset}>Try again</Button>
            </CardContent>
          </Card>
        </main>
      </body>
    </html>
  );
}
