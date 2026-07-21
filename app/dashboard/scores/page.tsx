/**
 * Designer Scores — performance scorecard for the Design OS team.
 * Positive: final approvals (+10 each)
 * Negative: corrections (-3 each), rejections (-5 each)
 */

import { Header } from "@/components/layout/header";
import { requireAuth } from "@/lib/auth";
import { getDesignerScores } from "@/app/actions/design-scores";
import { Trophy, CheckCircle2, RefreshCw, XCircle, Hourglass, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ScoresPage() {
  await requireAuth();
  const scores = await getDesignerScores();

  // Sort by score descending — top performer first
  const ranked = [...scores].sort((a, b) => b.score - a.score);

  return (
    <>
      <Header
        title="Designer Scores"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Design OS", href: "/dashboard/design-os" },
          { label: "Scores" },
        ]}
        showImport={false}
      />

      <main className="flex-1 p-4 sm:p-6 space-y-6 max-w-3xl">
        <p className="text-sm text-gray-500">
          Net score = <span className="text-green-600 font-medium">+10</span> per final approval&nbsp;·&nbsp;
          <span className="text-red-600 font-medium">-3</span> per correction&nbsp;·&nbsp;
          <span className="text-red-600 font-medium">-5</span> per rejection
        </p>

        <div className="space-y-4">
          {ranked.map((d, i) => (
            <div
              key={d.name}
              className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm"
            >
              {/* Header row */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {i === 0 ? (
                    <Trophy className="w-5 h-5 text-amber-500" />
                  ) : (
                    <Star className="w-5 h-5 text-gray-300" />
                  )}
                  <span className="text-lg font-bold text-gray-900">{d.name}</span>
                  <span className="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">
                    {d.tasksAssigned} task{d.tasksAssigned !== 1 ? "s" : ""} assigned
                  </span>
                </div>

                {/* Net score pill */}
                <div
                  className={`text-2xl font-black rounded-xl px-4 py-1 ${
                    d.score >= 0
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {d.score >= 0 ? `+${d.score}` : d.score}
                </div>
              </div>

              {/* Stat grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatTile
                  icon={<CheckCircle2 className="w-4 h-4 text-green-600" />}
                  label="Approved"
                  value={`+${d.finalApproved * 10}`}
                  sub={`${d.finalApproved} task${d.finalApproved !== 1 ? "s" : ""}`}
                  color="text-green-700"
                />
                <StatTile
                  icon={<RefreshCw className="w-4 h-4 text-orange-500" />}
                  label="Corrections"
                  value={d.corrections > 0 ? `-${d.corrections * 3}` : "0"}
                  sub={`${d.corrections} round${d.corrections !== 1 ? "s" : ""}`}
                  color={d.corrections > 0 ? "text-orange-600" : "text-gray-400"}
                />
                <StatTile
                  icon={<XCircle className="w-4 h-4 text-red-500" />}
                  label="Rejected"
                  value={d.rejected > 0 ? `-${d.rejected * 5}` : "0"}
                  sub={`${d.rejected} submission${d.rejected !== 1 ? "s" : ""}`}
                  color={d.rejected > 0 ? "text-red-600" : "text-gray-400"}
                />
                <StatTile
                  icon={<Hourglass className="w-4 h-4 text-blue-500" />}
                  label="Pending"
                  value={String(d.pending)}
                  sub="under review"
                  color="text-blue-600"
                />
              </div>
            </div>
          ))}
        </div>

        {ranked.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Trophy className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-700">No submissions yet</p>
            <p className="text-sm text-gray-500 mt-1">Scores appear once designers start submitting work.</p>
          </div>
        )}
      </main>
    </>
  );
}

function StatTile({
  icon, label, value, sub, color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="text-xs text-gray-500 font-medium">{label}</span>
      </div>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  );
}
