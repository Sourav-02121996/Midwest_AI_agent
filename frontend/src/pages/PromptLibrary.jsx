import React, { useEffect, useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Copy, Check, Search } from "lucide-react";
import { api } from "../lib/api";
import { copyToClipboard } from "../lib/clipboard";

export default function PromptLibrary() {
    const [prompts, setPrompts] = useState([]);
    const [active, setActive] = useState("All");
    const [q, setQ] = useState("");
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => {
        api.get("/prompts").then((r) => setPrompts(r.data));
    }, []);

    const categories = useMemo(() => {
        return ["All", ...Array.from(new Set(prompts.map((p) => p.category)))];
    }, [prompts]);

    const filtered = prompts.filter((p) => {
        const matchCat = active === "All" || p.category === active;
        const text = (p.title + p.use_case + p.prompt).toLowerCase();
        const matchQ = !q || text.includes(q.toLowerCase());
        return matchCat && matchQ;
    });

    async function copy(p) {
        const ok = await copyToClipboard(p.prompt, "Prompt copied");
        if (ok) {
            setCopiedId(p.id);
            setTimeout(() => setCopiedId(null), 1500);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="prompts-page">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Team Resource
                    </p>
                    <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                        Prompt Library
                    </h2>
                    <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                        Reusable, vetted AI prompts for marketing and sales workflows.
                        Tested on Midwest data, ready to copy.
                    </p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Search prompts…"
                        className="pl-9 w-72 h-9"
                        data-testid="prompts-search-input"
                    />
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {categories.map((c) => (
                    <button
                        key={c}
                        onClick={() => setActive(c)}
                        data-testid={`prompts-category-${c.replace(/[\s&]/g, "-").toLowerCase()}`}
                        className={`text-xs rounded-md px-3 py-1.5 border transition-colors ${
                            active === c
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                    >
                        {c}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filtered.map((p) => (
                    <div
                        key={p.id}
                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
                        data-testid={`prompt-card-${p.id}`}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-700 bg-blue-50/60 border border-blue-200 rounded-md inline-block px-2 py-0.5">
                                    {p.category}
                                </div>
                                <h3 className="font-heading text-base font-semibold text-slate-900 mt-3 leading-snug">
                                    {p.title}
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">{p.use_case}</p>
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copy(p)}
                                data-testid={`prompt-copy-${p.id}`}
                            >
                                {copiedId === p.id ? (
                                    <Check className="h-3.5 w-3.5" />
                                ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                )}
                            </Button>
                        </div>

                        <pre className="mt-4 text-xs whitespace-pre-wrap font-mono leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-md p-3 flex-1">
                            {p.prompt}
                        </pre>

                        <div className="mt-3 text-xs text-slate-500">
                            <span className="font-semibold uppercase tracking-[0.16em] text-slate-500">
                                Example output ·
                            </span>{" "}
                            <span className="text-slate-700">{p.example}</span>
                        </div>
                    </div>
                ))}
                {filtered.length === 0 && (
                    <div className="col-span-full bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-sm text-slate-500">
                        No prompts match that search yet.
                    </div>
                )}
            </div>
        </div>
    );
}
