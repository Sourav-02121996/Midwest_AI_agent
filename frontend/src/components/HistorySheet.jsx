import React, { useEffect, useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "./ui/sheet";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { History, Loader2 } from "lucide-react";
import { api } from "../lib/api";

function formatDate(iso) {
    try {
        const d = new Date(iso);
        return d.toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    } catch {
        return iso;
    }
}

const urgencyColor = (u) =>
    u === "High"
        ? "bg-orange-50 text-orange-700 border-orange-200"
        : u === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-slate-50 text-slate-700 border-slate-200";

export default function HistorySheet({ kind, onSelect, refreshKey }) {
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState(null);
    const [loadingId, setLoadingId] = useState(null);

    useEffect(() => {
        if (!open) return;
        setItems(null);
        api.get(`/history/${kind}`).then((r) => setItems(r.data));
    }, [open, kind, refreshKey]);

    async function loadRun(id) {
        setLoadingId(id);
        try {
            const { data } = await api.get(`/history/${kind}/${id}`);
            onSelect(data);
            setOpen(false);
        } finally {
            setLoadingId(null);
        }
    }

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setOpen(true)}
                data-testid={`${kind}-history-button`}
            >
                <History className="h-3.5 w-3.5 mr-1.5" />
                History
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent
                    className="w-full sm:max-w-md overflow-y-auto"
                    data-testid={`${kind}-history-sheet`}
                >
                    <SheetHeader>
                        <SheetTitle className="font-heading">
                            {kind === "inquiry" ? "Inquiry history" : "Content history"}
                        </SheetTitle>
                        <SheetDescription>
                            Your last 25 saved {kind === "inquiry" ? "inquiry analyses" : "content generations"}. Click any run to reload it.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="mt-6 space-y-2">
                        {items === null && (
                            <div className="h-24 bg-slate-100 rounded-md animate-pulse" />
                        )}
                        {items && items.length === 0 && (
                            <div className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-md p-6 text-center">
                                No saved runs yet. Run an analysis and it will appear here.
                            </div>
                        )}
                        {items &&
                            items.map((it) => (
                                <button
                                    key={it.id}
                                    onClick={() => loadRun(it.id)}
                                    className="w-full text-left bg-white border border-slate-200 rounded-md p-3 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                                    data-testid={`${kind}-history-item-${it.id}`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="text-[11px] uppercase tracking-[0.16em] text-slate-500">
                                            {formatDate(it.created_at)}
                                        </div>
                                        {loadingId === it.id && (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
                                        )}
                                    </div>
                                    {kind === "inquiry" ? (
                                        <>
                                            <div className="mt-2 text-sm text-slate-800 line-clamp-2">
                                                {it.preview}
                                            </div>
                                            <div className="flex items-center flex-wrap gap-1.5 mt-2">
                                                <Badge className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-blue-700 border-blue-200 border">
                                                    {it.industry}
                                                </Badge>
                                                <Badge className="text-[10px] px-1.5 py-0.5 bg-slate-50 text-slate-700 border-slate-200 border">
                                                    {it.category}
                                                </Badge>
                                                <Badge
                                                    className={`text-[10px] px-1.5 py-0.5 border ${urgencyColor(
                                                        it.urgency
                                                    )}`}
                                                >
                                                    {it.urgency}
                                                </Badge>
                                                <span className="ml-auto text-xs font-semibold tabular-nums text-slate-700">
                                                    {it.lead_score}/100
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mt-2 text-sm font-medium text-slate-900">
                                                {it.content_type}
                                            </div>
                                            <div className="text-xs text-slate-600 mt-0.5">
                                                {it.audience} · {it.tone} · {it.goal}
                                            </div>
                                            <div className="text-[11px] mt-1.5 text-slate-500">
                                                Brand voice{" "}
                                                <span className="font-semibold text-slate-700 tabular-nums">
                                                    {it.brand_voice_score}/100
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </button>
                            ))}
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}
