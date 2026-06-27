import { clientEnv } from "@/config/env";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 p-6">
      <div className="space-y-2">
        <Badge variant="secondary">Initialization complete</Badge>
        <h1 className="text-3xl font-bold tracking-tight">{clientEnv.NEXT_PUBLIC_APP_NAME}</h1>
        <p className="text-muted-foreground text-lg">
          Live Football Tournaments, Statistics &amp; Simulation Platform
        </p>
        <p className="text-muted-foreground text-sm">
          Project scaffold is ready. FIFA World Cup 2026 is the first tournament target.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stack</CardTitle>
          <CardDescription>Configured and ready for development</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            <li>Next.js 15 ?- TypeScript ?- Tailwind CSS ?- shadcn/ui</li>
            <li>Prisma ORM ?- PostgreSQL ?- NextAuth</li>
            <li>Docker ?- GitHub Actions ?- External API adapters (stub)</li>
          </ul>
        </CardContent>
      </Card>
    </main>
  );
}

