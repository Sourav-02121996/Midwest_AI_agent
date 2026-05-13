import React, { useEffect, useState } from "react";
import {
    Inbox,
    Tags,
    Gauge,
    MessageSquare,
    Send,
    BarChart3,
    FileText,
    ChevronRight,
    Sparkles,
} from "lucide-react";
import { api } from "../lib/api";

const ICONS = { Inbox, Tags, Gauge, MessageSquare, Send, BarChart3, FileText };

export default function WorkflowPage() {
    const [steps, setSteps] = useState([]);
    useEffect(() => {
        api.get("/workflow").then((r) => setSteps(r.data));
    }, []);

    return (
        <div className="space-y-8 animate-fade-in-up" data-testid="workflow-page">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    How it all connects
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                    AI Workflow Builder
                </h2>
                <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                    A single inquiry travels through seven AI-assisted steps. Every
                    handoff is visible and auditable.
                </p>
            </div>

            {/* Horizontal flow (scrolls on small screens) */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
                <div className="flex items-stretch gap-2 min-w-[1100px]">
                    {steps.map((s, i) => {
                        const Icon = ICONS[s.icon] || Inbox;
                        return (
                            <React.Fragment key={s.step}>
                                <div
                                    className="flex-1 min-w-[140px] bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col"
                                    data-testid={`workflow-step-${s.step}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="h-8 w-8 rounded-md bg-white border border-slate-200 flex items-center justify-center">
                                            <Icon className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                                            Step {s.step}
                                        </span>
                                    </div>
                                    <div className="mt-3 font-heading text-sm font-semibold text-slate-900 leading-tight">
                                        {s.title}
                                    </div>
                                    <div className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                                        {s.desc}
                                    </div>
                                </div>
                                {i < steps.length - 1 && (
                                    <div className="flex items-center justify-center px-1">
                                        <ChevronRight className="h-5 w-5 text-slate-300" />
                                    </div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Detail strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Highlight
                    title="Every step is traceable"
                    text="Each handoff logs which model, which prompt, and which version produced the output. Audit-ready by default."
                />
                <Highlight
                    title="Humans stay in the loop"
                    text="Reps review AI drafts before send. Marketing reviews content before publish. AI accelerates judgment; it doesn't replace it."
                />
                <Highlight
                    title="Insights compound weekly"
                    text="Every classified inquiry feeds segmentation, content roadmap, and the leadership digest — no extra work required."
                />
            </div>

            {/* CTA */}
            <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                        <h3 className="font-heading text-base font-semibold text-slate-900">
                            Ready to pilot?
                        </h3>
                        <p className="text-sm text-slate-700 mt-0.5">
                            Start with steps 1–3 on the food-manufacturing inbox. 30-day
                            pilot, two reps, weekly report. Low risk, measurable upside.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="bg-white border border-slate-200 rounded-md px-2.5 py-1">
                        Pilot · 30 days
                    </span>
                    <span className="bg-white border border-slate-200 rounded-md px-2.5 py-1">
                        2 reps
                    </span>
                    <span className="bg-white border border-slate-200 rounded-md px-2.5 py-1">
                        Weekly review
                    </span>
                </div>
            </div>
        </div>
    );
}

function Highlight({ title, text }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-heading text-sm font-semibold text-slate-900">
                {title}
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{text}</p>
        </div>
    );
}
