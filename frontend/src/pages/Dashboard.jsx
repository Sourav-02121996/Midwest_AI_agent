import React, { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    LineChart,
    Line,
    CartesianGrid,
} from "recharts";
import {
    ArrowUpRight,
    ArrowDownRight,
    Minus,
    Sparkles,
    Inbox,
    Gauge,
    FileText,
    ShieldCheck,
    Factory,
} from "lucide-react";
import { api } from "../lib/api";

const KPI_ICONS = [Inbox, Gauge, Sparkles, FileText, ShieldCheck, Factory];

function trendIcon(t) {
    if (t === "up") return <ArrowUpRight className="h-3.5 w-3.5" />;
    if (t === "down") return <ArrowDownRight className="h-3.5 w-3.5" />;
    return <Minus className="h-3.5 w-3.5" />;
}

function trendColor(t) {
    if (t === "up") return "text-emerald-700 bg-emerald-50 border-emerald-200";
    if (t === "down") return "text-emerald-700 bg-emerald-50 border-emerald-200";
    return "text-slate-600 bg-slate-50 border-slate-200";
}

export default function Dashboard() {
    const [m, setM] = useState(null);
    useEffect(() => {
        api.get("/dashboard/metrics").then((r) => setM(r.data));
    }, []);

    if (!m) {
        return (
            <div className="space-y-6">
                <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="h-72 bg-slate-100 rounded-xl animate-pulse" />
                    <div className="h-72 bg-slate-100 rounded-xl animate-pulse" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in-up" data-testid="dashboard-page">
            {/* Header strip */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Week of Feb 10, 2026
                    </p>
                    <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                        Good morning, Sarah.
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                        Here&rsquo;s how marketing and sales are tracking against
                        your AI growth goals this week.
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 border border-slate-200 rounded-md px-3 py-2 bg-white">
                    <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                    AI saved roughly{" "}
                    <span className="font-semibold text-slate-900">21 hours</span>{" "}
                    across the team this week.
                </div>
            </div>

            {/* KPI cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="dashboard-kpis">
                {m.kpis.map((k, i) => {
                    const Icon = KPI_ICONS[i % KPI_ICONS.length];
                    return (
                        <div
                            key={k.label}
                            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                            data-testid={`kpi-card-${i}`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                    {k.label}
                                </div>
                                <div className="h-8 w-8 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center">
                                    <Icon className="h-4 w-4 text-blue-600" />
                                </div>
                            </div>
                            <div className="font-heading text-3xl font-bold tabular-nums text-slate-900 mt-4">
                                {k.value}
                            </div>
                            <div
                                className={`inline-flex items-center gap-1 text-[11px] font-medium border rounded-md px-2 py-0.5 mt-3 ${trendColor(
                                    k.trend
                                )}`}
                            >
                                {trendIcon(k.trend)}
                                {k.delta}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <ChartCard title="Leads by industry" subtitle="Pipeline mix this quarter">
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={m.leads_by_industry} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                            <CartesianGrid stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="industry" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip cursor={{ fill: "#F1F5F9" }} contentStyle={tooltipStyle} />
                            <Bar dataKey="leads" fill="#2563EB" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Inquiry volume over time" subtitle="Last 7 weeks">
                    <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={m.inquiry_volume} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.4} />
                                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="week" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Area
                                type="monotone"
                                dataKey="inquiries"
                                stroke="#2563EB"
                                fill="url(#g1)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>

            {/* Charts row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <ChartCard title="Campaign performance" subtitle="Opens vs. clicks (%)">
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={m.campaign_performance} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                            <CartesianGrid stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="campaign" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Bar dataKey="opens" fill="#0F172A" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="clicks" fill="#EA580C" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Customer engagement score" subtitle="6-month trend">
                    <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={m.engagement} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                            <CartesianGrid stroke="#E2E8F0" vertical={false} />
                            <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} domain={[40, 100]} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Line
                                type="monotone"
                                dataKey="score"
                                stroke="#2563EB"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: "#2563EB" }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>
        </div>
    );
}

const tooltipStyle = {
    background: "#0F172A",
    border: "none",
    borderRadius: 6,
    fontSize: 12,
    color: "white",
};

function ChartCard({ title, subtitle, children }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-end justify-between mb-4">
                <div>
                    <h3 className="font-heading text-base font-semibold text-slate-900">
                        {title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
                </div>
            </div>
            {children}
        </div>
    );
}
