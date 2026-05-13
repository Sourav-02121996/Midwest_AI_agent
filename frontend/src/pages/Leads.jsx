import React, { useEffect, useState } from "react";
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "../components/ui/sheet";
import { api } from "../lib/api";
import { Filter as FilterIcon } from "lucide-react";

const urgencyColor = (u) =>
    u === "High"
        ? "bg-orange-50 text-orange-700 border-orange-200"
        : u === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-slate-50 text-slate-700 border-slate-200";

const statusColor = (s) =>
    s === "Qualified"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : s === "New"
        ? "bg-blue-50 text-blue-700 border-blue-200"
        : "bg-slate-50 text-slate-700 border-slate-200";

function scoreColor(s) {
    if (s >= 80) return "text-emerald-700 bg-emerald-50";
    if (s >= 60) return "text-blue-700 bg-blue-50";
    return "text-slate-700 bg-slate-100";
}

export default function Leads() {
    const [leads, setLeads] = useState([]);
    const [filter, setFilter] = useState("All");
    const [active, setActive] = useState(null);

    useEffect(() => {
        api.get("/leads").then((r) => setLeads(r.data));
    }, []);

    const industries = ["All", ...Array.from(new Set(leads.map((l) => l.industry)))];
    const filtered = filter === "All" ? leads : leads.filter((l) => l.industry === filter);

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="leads-page">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Sales
                    </p>
                    <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                        Lead Qualification
                    </h2>
                    <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                        Scored, sorted, and ranked. Click any lead to see the reasoning,
                        a draft email, and recommended follow-up questions.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <FilterIcon className="h-3.5 w-3.5 text-slate-400" />
                    {industries.map((i) => (
                        <button
                            key={i}
                            onClick={() => setFilter(i)}
                            data-testid={`leads-filter-${i.replace(/\s/g, "-").toLowerCase()}`}
                            className={`text-xs rounded-md px-2.5 py-1 border transition-colors ${
                                filter === i
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                            }`}
                        >
                            {i}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Company
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Industry
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Inquiry
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Fit
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Urgency
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500 text-right">
                                Score
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Recommended action
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-[0.14em] font-semibold text-slate-500">
                                Status
                            </TableHead>
                            <TableHead />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.map((l) => (
                            <TableRow
                                key={l.id}
                                className="cursor-pointer even:bg-slate-50/40 hover:bg-blue-50/40"
                                onClick={() => setActive(l)}
                                data-testid={`lead-row-${l.id}`}
                            >
                                <TableCell>
                                    <div className="font-medium text-slate-900">{l.company}</div>
                                    <div className="text-xs text-slate-500">{l.contact}</div>
                                </TableCell>
                                <TableCell className="text-sm text-slate-700">{l.industry}</TableCell>
                                <TableCell className="text-sm text-slate-700">{l.inquiry_type}</TableCell>
                                <TableCell className="text-sm text-slate-700">{l.estimated_fit}</TableCell>
                                <TableCell>
                                    <Badge className={`text-[11px] px-2 py-0.5 border ${urgencyColor(l.urgency)}`}>
                                        {l.urgency}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <span className={`inline-block tabular-nums text-sm font-semibold rounded-md px-2 py-0.5 ${scoreColor(l.score)}`}>
                                        {l.score}
                                    </span>
                                </TableCell>
                                <TableCell className="text-sm text-slate-700 max-w-[240px]">
                                    {l.recommended_action}
                                </TableCell>
                                <TableCell>
                                    <Badge className={`text-[11px] px-2 py-0.5 border ${statusColor(l.status)}`}>
                                        {l.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                                        View
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Sheet open={!!active} onOpenChange={(o) => !o && setActive(null)}>
                <SheetContent className="w-full sm:max-w-xl overflow-y-auto" data-testid="lead-detail-sheet">
                    {active && (
                        <>
                            <SheetHeader className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Badge className={`text-[11px] px-2 py-0.5 border ${urgencyColor(active.urgency)}`}>
                                        {active.urgency} priority
                                    </Badge>
                                    <span className={`tabular-nums text-xs font-semibold rounded-md px-2 py-0.5 ${scoreColor(active.score)}`}>
                                        Score {active.score}
                                    </span>
                                    <span className="text-xs text-slate-500">·</span>
                                    <span className="text-xs text-slate-500">Est. value {active.value}</span>
                                </div>
                                <SheetTitle className="font-heading text-2xl">{active.company}</SheetTitle>
                                <SheetDescription>
                                    {active.contact} · {active.industry} · {active.inquiry_type}
                                </SheetDescription>
                            </SheetHeader>

                            <div className="mt-6 space-y-5">
                                <Section title="Why this lead is " score={active}>
                                    <ul className="space-y-2 text-sm text-slate-700">
                                        {active.reasoning.map((r, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                                                {r}
                                            </li>
                                        ))}
                                    </ul>
                                </Section>

                                <div>
                                    <h4 className="font-heading text-sm font-semibold text-slate-900 mb-2">
                                        Suggested sales email
                                    </h4>
                                    <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-md p-4">
                                        {active.draft_email}
                                    </pre>
                                </div>

                                <div>
                                    <h4 className="font-heading text-sm font-semibold text-slate-900 mb-2">
                                        Recommended follow-up questions
                                    </h4>
                                    <ul className="space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                                        {active.follow_up.map((q, i) => (
                                            <li key={i}>{q}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="bg-blue-50/50 border border-blue-200 rounded-md p-4">
                                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                                        Marketing segment
                                    </div>
                                    <div className="text-sm text-slate-900 font-medium mt-1">
                                        {active.segment}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}

function Section({ title, score, children }) {
    const priority = score.score >= 80 ? "high" : score.score >= 60 ? "medium" : "low";
    return (
        <div>
            <h4 className="font-heading text-sm font-semibold text-slate-900 mb-2">
                {title}
                <span
                    className={
                        priority === "high"
                            ? "text-orange-700"
                            : priority === "medium"
                            ? "text-amber-700"
                            : "text-slate-600"
                    }
                >
                    {priority} priority
                </span>
            </h4>
            {children}
        </div>
    );
}
