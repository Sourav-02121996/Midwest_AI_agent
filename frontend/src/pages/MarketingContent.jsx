import React, { useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../components/ui/select";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Loader2, Sparkles, Wand2, Copy, Check } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { copyToClipboard } from "../lib/clipboard";
import { toast } from "sonner";
import HistorySheet from "../components/HistorySheet";

const CONTENT_TYPES = ["Email campaign", "LinkedIn post", "Blog outline", "Product description", "Website copy"];
const AUDIENCES = ["Food Manufacturing", "Industrial Processing", "HVAC", "Purchasing Manager", "Operations Manager"];
const TONES = ["Professional", "Technical", "Simple", "Customer-friendly"];
const GOALS = ["Educate", "Generate leads", "Promote product", "Follow up", "Improve awareness"];

export default function MarketingContent() {
    const [form, setForm] = useState({
        content_type: "Email campaign",
        audience: "Food Manufacturing",
        tone: "Professional",
        goal: "Generate leads",
        key_points: "Cut filter changeouts by 38%, NSF-61 compliant, 90-day payback",
    });
    const [out, setOut] = useState(null);
    const [loading, setLoading] = useState(false);
    const [improving, setImproving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [historyKey, setHistoryKey] = useState(0);

    function set(k, v) {
        setForm((f) => ({ ...f, [k]: v }));
    }

    async function generate() {
        setLoading(true);
        setOut(null);
        try {
            await new Promise((r) => setTimeout(r, 800));
            const { data } = await api.post("/content/generate", form);
            setOut(data);
            setHistoryKey((k) => k + 1);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setLoading(false);
        }
    }

    function loadFromHistory(run) {
        setForm({
            content_type: run.input.content_type || "Email campaign",
            audience: run.input.audience || "Food Manufacturing",
            tone: run.input.tone || "Professional",
            goal: run.input.goal || "Generate leads",
            key_points: run.input.key_points || "",
        });
        setOut(run.result);
        toast.success("Loaded saved run");
    }

    async function improve() {
        if (!out) return;
        setImproving(true);
        try {
            const { data } = await api.post("/content/improve", { text: out.content });
            setOut({ ...out, content: data.improved, brand_voice_score: data.brand_voice_score });
            toast.success("Polished for Midwest brand voice");
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setImproving(false);
        }
    }

    async function copyContent() {
        const ok = await copyToClipboard(out.content, "Content copied");
        if (ok) {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="content-page">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Marketing
                    </p>
                    <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                        AI Marketing Content Assistant
                    </h2>
                    <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                        Generate on-brand content for any channel. Tune by audience,
                        tone, and goal — then polish for Midwest&rsquo;s voice in one click.
                    </p>
                </div>
                <HistorySheet kind="content" onSelect={loadFromHistory} refreshKey={historyKey} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Form */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
                    <Field label="Content type">
                        <Select value={form.content_type} onValueChange={(v) => set("content_type", v)}>
                            <SelectTrigger data-testid="content-type-select"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {CONTENT_TYPES.map((c) => (
                                    <SelectItem key={c} value={c}>{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Target audience">
                        <Select value={form.audience} onValueChange={(v) => set("audience", v)}>
                            <SelectTrigger data-testid="content-audience-select"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {AUDIENCES.map((c) => (
                                    <SelectItem key={c} value={c}>{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Tone">
                            <Select value={form.tone} onValueChange={(v) => set("tone", v)}>
                                <SelectTrigger data-testid="content-tone-select"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {TONES.map((c) => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field label="Goal">
                            <Select value={form.goal} onValueChange={(v) => set("goal", v)}>
                                <SelectTrigger data-testid="content-goal-select"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {GOALS.map((c) => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    </div>
                    <Field label="Key points (optional)">
                        <Textarea
                            rows={3}
                            value={form.key_points}
                            onChange={(e) => set("key_points", e.target.value)}
                            placeholder="One or two specific points you want included…"
                            data-testid="content-keypoints-input"
                        />
                    </Field>

                    <Button
                        onClick={generate}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10"
                        data-testid="content-generate-button"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Generating content…
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4 mr-2" />
                                Generate content
                            </>
                        )}
                    </Button>
                </div>

                {/* Output */}
                <div className="lg:col-span-3 space-y-4">
                    {!out && !loading && (
                        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
                            <Sparkles className="h-6 w-6 text-blue-600 mx-auto" />
                            <h3 className="font-heading text-base font-semibold text-slate-900 mt-3">
                                Pick your inputs and generate
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Output appears here in seconds.
                            </p>
                        </div>
                    )}
                    {loading && (
                        <div className="space-y-3">
                            <div className="h-12 bg-slate-100 rounded-xl animate-pulse" />
                            <div className="h-64 bg-slate-100 rounded-xl animate-pulse" />
                        </div>
                    )}
                    {out && (
                        <>
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="bg-blue-50/60 border border-blue-200 rounded-md px-3 py-1.5 text-xs">
                                    <span className="text-slate-500">Brand voice score</span>{" "}
                                    <span className="font-semibold text-blue-700 tabular-nums" data-testid="content-voice-score">
                                        {out.brand_voice_score}/100
                                    </span>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={improve}
                                    disabled={improving}
                                    data-testid="content-improve-button"
                                >
                                    {improving ? (
                                        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                    ) : (
                                        <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                                    )}
                                    Improve for Midwest brand voice
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={copyContent}
                                    data-testid="content-copy-button"
                                >
                                    {copied ? (
                                        <Check className="h-3.5 w-3.5 mr-1.5" />
                                    ) : (
                                        <Copy className="h-3.5 w-3.5 mr-1.5" />
                                    )}
                                    Copy
                                </Button>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-xl p-5">
                                <h3 className="font-heading text-base font-semibold text-slate-900">
                                    Generated content
                                </h3>
                                <pre
                                    className="mt-3 text-sm whitespace-pre-wrap font-sans leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-md p-4"
                                    data-testid="content-output"
                                >
                                    {out.content}
                                </pre>
                            </div>

                            {out.subject_lines.length > 0 && (
                                <div className="bg-white border border-slate-200 rounded-xl p-5">
                                    <h3 className="font-heading text-base font-semibold text-slate-900">
                                        Subject line options
                                    </h3>
                                    <ul className="mt-3 space-y-2" data-testid="content-subject-lines">
                                        {out.subject_lines.map((s, i) => (
                                            <li
                                                key={i}
                                                className="text-sm bg-blue-50/40 border border-blue-100 rounded-md px-3 py-2 text-slate-800"
                                            >
                                                {s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white border border-slate-200 rounded-xl p-5">
                                    <h3 className="font-heading text-base font-semibold text-slate-900">
                                        Call-to-action ideas
                                    </h3>
                                    <ul className="mt-3 space-y-1.5 text-sm text-slate-700 list-disc list-inside" data-testid="content-ctas">
                                        {out.ctas.map((c, i) => (
                                            <li key={i}>{c}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-xl p-5">
                                    <h3 className="font-heading text-base font-semibold text-slate-900">
                                        Improvement suggestions
                                    </h3>
                                    <ul className="mt-3 space-y-1.5 text-sm text-slate-700 list-disc list-inside" data-testid="content-suggestions">
                                        {out.suggestions.map((c, i) => (
                                            <li key={i}>{c}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function Field({ label, children }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                {label}
            </Label>
            {children}
        </div>
    );
}
