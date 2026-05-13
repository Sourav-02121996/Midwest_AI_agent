import React, { useEffect, useState } from "react";
import { Badge } from "../components/ui/badge";
import { TrendingUp, Sparkles, Target, ArrowRight, Gauge } from "lucide-react";
import { api } from "../lib/api";

const diffColor = (d) =>
    d === "Low"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : d === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-orange-50 text-orange-700 border-orange-200";

export default function Recommendations() {
    const [recs, setRecs] = useState([]);
    useEffect(() => {
        api.get("/recommendations").then((r) => setRecs(r.data));
    }, []);

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="recommendations-page">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Leadership Brief
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                    AI-Driven Recommendations for Leadership
                </h2>
                <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                    A prioritized roadmap of where AI can move the needle for
                    Midwest&rsquo;s marketing and sales motion in the next 90 days.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recs.map((r, idx) => (
                    <div
                        key={r.id}
                        className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                        data-testid={`recommendation-${r.id}`}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="h-9 w-9 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                                <span className="font-heading text-sm font-bold text-blue-700 tabular-nums">
                                    {String(idx + 1).padStart(2, "0")}
                                </span>
                            </div>
                            <Badge className={`text-[11px] px-2 py-0.5 border ${diffColor(r.difficulty)}`}>
                                {r.difficulty} difficulty
                            </Badge>
                        </div>
                        <h3 className="font-heading text-lg font-semibold text-slate-900 mt-4 leading-snug">
                            {r.title}
                        </h3>

                        <div className="mt-4 space-y-3 text-sm text-slate-700 flex-1">
                            <Line icon={Target} label="Business problem" text={r.problem} accent="text-slate-700" />
                            <Line icon={Sparkles} label="AI solution" text={r.solution} accent="text-blue-700" />
                            <Line icon={TrendingUp} label="Expected impact" text={r.impact} accent="text-emerald-700" />
                            <Line icon={ArrowRight} label="Next step" text={r.next_step} accent="text-slate-700" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                        Portfolio view
                    </div>
                    <h3 className="font-heading text-xl font-semibold mt-1">
                        If we run all six in parallel
                    </h3>
                    <p className="text-sm text-slate-300 mt-1 max-w-xl">
                        Conservative estimate, blended across pilots and full rollouts.
                    </p>
                </div>
                <div className="grid grid-cols-3 gap-6">
                    <Stat n="+$1.1M" l="Projected ARR uplift" />
                    <Stat n="32 hrs/wk" l="Rep time recovered" />
                    <Stat n="3 quarters" l="Time to full ROI" />
                </div>
            </div>
        </div>
    );
}

function Line({ icon: Icon, label, text, accent }) {
    return (
        <div className="flex gap-3">
            <Icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${accent}`} />
            <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {label}
                </div>
                <div className="text-sm text-slate-800 leading-relaxed">{text}</div>
            </div>
        </div>
    );
}

function Stat({ n, l }) {
    return (
        <div>
            <div className="font-heading text-2xl font-bold tabular-nums">{n}</div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-slate-400 mt-0.5">
                {l}
            </div>
        </div>
    );
}
