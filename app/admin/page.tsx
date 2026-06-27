export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">⚽ FootballHub Admin</h1>
        <p className="mt-2 text-gray-500">
          Football Management Platform
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">🏆 Competitions</h2>
          <p className="mt-2 text-sm text-gray-500">
            World Cup, Champions League, Premier League...
          </p>
        </div>

        <div className="rounded-xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">📅 Seasons</h2>
          <p className="mt-2 text-sm text-gray-500">
            Manage every competition season.
          </p>
        </div>

        <div className="rounded-xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">👥 Teams</h2>
          <p className="mt-2 text-sm text-gray-500">
            Clubs & National Teams.
          </p>
        </div>

        <div className="rounded-xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">⚽ Matches</h2>
          <p className="mt-2 text-sm text-gray-500">
            Fixtures, Results & Statistics.
          </p>
        </div>
      </div>
    </main>
  );
}