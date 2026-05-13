import React, { useState } from "react";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { toast } from "sonner";

const SAMPLE = `Midwest Filtration offers industry-leading, best-in-class, cutting-edge filtration solutions for a lot of industries. Our world-class team delivers really great products with a lot of synergy across our customer base.`;

const LABELS = {
    clarity: "Clarity",
    professional_tone: "Professional tone",
    customer_focus: "Customer focus",
    technical_accuracy: "Technical accuracy",
    brand_consistency: "Brand consistency",
};

export default function BrandVoice() {
    const [text, setText] = useState(SAMPLE);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    async function check() {
        if (!text.trim()) return;
        setLoading(true);
        setResult(null);
        try {
            await new Promise((r) => setTimeout(r, 700));
            const { data } = await api.post("/brand-voice/check", { text });
            setResult(data);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="brand-voice-page">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Brand Consistency
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                    Brand Voice Checker
                </h2>
                <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                    Paste any outbound copy — marketing email, sales follow-up, web
                    page — and the assistant scores it against Midwest&rsquo;s voice.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
                    <h3 className="font-heading text-base font-semibold text-slate-900">
                        Your copy
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 mb-4">
                        Tip: paste a real outbound email to see how it scores.
                    </p>
                    <Textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        rows={14}
                        className="resize-none font-mono text-sm bg-slate-50 border-slate-200"
                        data-testid="brand-voice-textarea"
                    />
                    <Button
                        onClick={check}
                        disabled={loading}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white"
                        data-testid="brand-voice-check-button"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Scoring brand voice…
                            </>
                        ) : (
                            <>
                                <ShieldCheck className="h-4 w-4 mr-2" />
                                Check brand voice
                            </>
                        )}
                    </Button>
                </div>

                <div className="lg:col-span-3 space-y-5">
                    {!result && !loading && (
                        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
                            <ShieldCheck className="h-6 w-6 text-blue-600 mx-auto" />
                            <h3 className="font-heading text-base font-semibold text-slate-900 mt-3">
                                Run a check to see scores
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                You&rsquo;ll get five dimension scores plus a polished version.
                            </p>
                        </div>
                    )}
                    {loading && (
                        <div className="space-y-3">
                            <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
                            <div className="h-60 bg-slate-100 rounded-xl animate-pulse" />
                        </div>
                    )}
                    {result && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3" data-testid="brand-voice-scores">
                                {Object.entries(result.scores).map(([k, v]) => (
                                    <div key={k} className="bg-white border border-slate-200 rounded-xl p-4">
                                        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                                            {LABELS[k]}
                                        </div>
                                        <div className="font-heading text-2xl font-bold tabular-nums text-slate-900 mt-2">
                                            {v}
                                        </div>
                                        <Progress value={v} className="h-1.5 mt-2" />
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-red-50/50 border border-red-200 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="h-2 w-2 rounded-full bg-red-500" />
                                        <h3 className="font-heading text-sm font-semibold text-red-900">
                                            Before
                                        </h3>
                                    </div>
                                    <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed text-slate-800" data-testid="brand-voice-before">
                                        {result.before}
                                    </pre>
                                </div>
                                <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-5">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                        <h3 className="font-heading text-sm font-semibold text-emerald-900">
                                            After (Midwest voice)
                                        </h3>
                                    </div>
                                    <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed text-slate-800" data-testid="brand-voice-after">
                                        {result.after}
                                    </pre>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-xl p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <Sparkles className="h-4 w-4 text-blue-600" />
                                    <h3 className="font-heading text-base font-semibold text-slate-900">
                                        Suggested improvements
                                    </h3>
                                </div>
                                <ul className="space-y-2 text-sm text-slate-700" data-testid="brand-voice-suggestions">
                                    {result.suggestions.map((s, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-600" />
                                            {s}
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
