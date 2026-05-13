import React, { useState } from "react";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { copyToClipboard } from "../lib/clipboard";
import { toast } from "sonner";
import HistorySheet from "../components/HistorySheet";

const SAMPLE = `Hi, we are a food processing company looking for filtration media that can handle high-volume liquid filtration. Can someone recommend options? We need to make a decision this week.`;

const urgencyColor = (u) =>
    u === "High"
        ? "bg-orange-50 text-orange-700 border-orange-200"
        : u === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-slate-50 text-slate-700 border-slate-200";

export default function Inquiry() {
    const [text, setText] = useState(SAMPLE);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [copied, setCopied] = useState(false);
    const [historyKey, setHistoryKey] = useState(0);

    async function analyze() {
        if (!text.trim()) return;
        setLoading(true);
        setResult(null);
        try {
            await new Promise((r) => setTimeout(r, 700));
            const res = await api.post("/inquiry/analyze", { text });
            setResult(res.data);
            setHistoryKey((k) => k + 1);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setLoading(false);
        }
    }

    function loadFromHistory(run) {
        setText(run.input_text);
        setResult(run.result);
        toast.success("Loaded saved run");
    }

    async function copyEmail() {
        const ok = await copyToClipboard(result.draft_email, "Draft email copied to clipboard");
        if (ok) {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="inquiry-page">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Customer Engagement
                    </p>
                    <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                        AI Customer Inquiry Assistant
                    </h2>
                    <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                        Paste an inbound inquiry. The assistant classifies it, scores
                        the lead, drafts a tailored reply, and recommends the right
                        internal owner — in seconds.
                    </p>
                </div>
                <HistorySheet kind="inquiry" onSelect={loadFromHistory} refreshKey={historyKey} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Input */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
                    <h3 className="font-heading text-base font-semibold text-slate-900">
                        Inbound inquiry
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 mb-4">
                        From email, web form, or RFQ.
                    </p>
                    <Textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={12}
                        className="resize-none font-mono text-sm leading-relaxed bg-slate-50 border-slate-200"
                        data-testid="inquiry-textarea"
                    />
                    <div className="flex items-center justify-between mt-4 gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setText(SAMPLE)}
                            data-testid="inquiry-sample-button"
                            className="text-xs"
                        >
                            Load sample
                        </Button>
                        <Button
                            onClick={analyze}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            data-testid="inquiry-analyze-button"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Analyzing inquiry…
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-4 w-4 mr-2" />
                                    Analyze with AI
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Output */}
                <div className="lg:col-span-3 space-y-5">
                    {!result && !loading && (
                        <EmptyState />
                    )}
                    {loading && <LoadingState />}
                    {result && (
                        <>
                            {/* Bento grid of classification */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-testid="inquiry-classification">
                                <MetaCard label="Industry" value={result.industry} />
                                <MetaCard label="Category" value={result.category} />
                                <MetaCard
                                    label="Urgency"
                                    value={
                                        <Badge
                                            className={`text-[11px] px-2 py-0.5 border ${urgencyColor(
                                                result.urgency
                                            )}`}
                                        >
                                            {result.urgency}
                                        </Badge>
                                    }
                                />
                                <MetaCard
                                    label="Lead score"
                                    value={
                                        <div className="flex items-end gap-1.5">
                                            <span className="font-heading text-2xl font-bold tabular-nums text-slate-900">
                                                {result.lead_score}
                                            </span>
                                            <span className="text-xs text-slate-500 pb-1">/100</span>
                                        </div>
                                    }
                                />
                            </div>

                            {/* Next action + owner */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4">
                                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                                        Recommended next action
                                    </div>
                                    <p className="text-sm text-slate-800 mt-2 leading-relaxed" data-testid="inquiry-next-action">
                                        {result.next_action}
                                    </p>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-xl p-4">
                                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                        Suggested owner
                                    </div>
                                    <p className="text-sm text-slate-900 mt-2 font-medium" data-testid="inquiry-owner">
                                        {result.owner}
                                    </p>
                                </div>
                            </div>

                            {/* Draft email */}
                            <div className="bg-white border border-slate-200 rounded-xl p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="font-heading text-base font-semibold text-slate-900">
                                            Draft sales response
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Generated in Midwest&rsquo;s brand voice.
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={copyEmail}
                                        data-testid="inquiry-copy-email-button"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="h-3.5 w-3.5 mr-1.5" /> Copied
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3.5 w-3.5 mr-1.5" /> Copy
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <pre
                                    className="mt-4 text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 border border-slate-200 rounded-md p-4"
                                    data-testid="inquiry-draft-email"
                                >
                                    {result.draft_email}
                                </pre>
                            </div>

                            {/* Follow-up */}
                            <div className="bg-white border border-slate-200 rounded-xl p-5">
                                <h3 className="font-heading text-base font-semibold text-slate-900">
                                    Recommended follow-up questions
                                </h3>
                                <ul className="mt-3 space-y-2" data-testid="inquiry-followup">
                                    {result.follow_up_questions.map((q, i) => (
                                        <li
                                            key={i}
                                            className="flex items-start gap-3 text-sm text-slate-700"
                                        >
                                            <span className="mt-1 h-5 w-5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold flex items-center justify-center flex-shrink-0">
                                                {i + 1}
                                            </span>
                                            <span>{q}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function MetaCard({ label, value }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {label}
            </div>
            <div className="mt-2 text-sm font-medium text-slate-900">{value}</div>
        </div>
    );
}

function EmptyState() {
    return (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
            <Sparkles className="h-6 w-6 text-blue-600 mx-auto" />
            <h3 className="font-heading text-base font-semibold text-slate-900 mt-3">
                Ready when you are
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Paste a customer inquiry and click <span className="font-medium">Analyze with AI</span>.
                You&rsquo;ll get a structured response in under 2 seconds.
            </p>
        </div>
    );
}

function LoadingState() {
    return (
        <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                ))}
            </div>
            <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
            <div className="h-48 bg-slate-100 rounded-xl animate-pulse" />
        </div>
    );
}
