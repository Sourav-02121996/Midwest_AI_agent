import React, { useState } from "react";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Loader2, Compass, Target, MessageCircle, FileText } from "lucide-react";
import { api, formatApiError } from "../lib/api";
import { toast } from "sonner";

const SEGMENTS = ["Food Manufacturing", "Industrial Processing", "HVAC", "Water Treatment", "Packaging", "Pharmaceutical"];
const GOALS = ["Positioning audit", "Campaign planning", "Win/loss insight", "Product launch", "Account targeting"];

export default function MarketResearch() {
    const [form, setForm] = useState({
        industry: "Food Manufacturing",
        competitor: "Northgate Filtration Co.",
        product_category: "Liquid filtration media",
        goal: "Positioning audit",
    });
    const [out, setOut] = useState(null);
    const [loading, setLoading] = useState(false);

    function set(k, v) {
        setForm((f) => ({ ...f, [k]: v }));
    }

    async function run() {
        setLoading(true);
        setOut(null);
        try {
            await new Promise((r) => setTimeout(r, 900));
            const { data } = await api.post("/research/run", form);
            setOut(data);
        } catch (e) {
            toast.error(formatApiError(e));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="research-page">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Strategy
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 mt-1">
                    Market Research Assistant
                </h2>
                <p className="text-slate-500 text-sm mt-1 max-w-2xl">
                    Summarize trends, surface buyer pain points, and turn them into
                    campaign-ready angles in minutes.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
                    <Field label="Industry segment">
                        <Select value={form.industry} onValueChange={(v) => set("industry", v)}>
                            <SelectTrigger data-testid="research-industry-select"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {SEGMENTS.map((s) => (
                                    <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Competitor name">
                        <Input
                            value={form.competitor}
                            onChange={(e) => set("competitor", e.target.value)}
                            data-testid="research-competitor-input"
                        />
                    </Field>
                    <Field label="Product category">
                        <Input
                            value={form.product_category}
                            onChange={(e) => set("product_category", e.target.value)}
                            data-testid="research-product-input"
                        />
                    </Field>
                    <Field label="Research goal">
                        <Select value={form.goal} onValueChange={(v) => set("goal", v)}>
                            <SelectTrigger data-testid="research-goal-select"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {GOALS.map((g) => (
                                    <SelectItem key={g} value={g}>{g}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Button
                        onClick={run}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                        data-testid="research-run-button"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Generating research…
                            </>
                        ) : (
                            <>
                                <Compass className="h-4 w-4 mr-2" />
                                Run research
                            </>
                        )}
                    </Button>
                </div>

                <div className="lg:col-span-3 space-y-4">
                    {!out && !loading && (
                        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
                            <Compass className="h-6 w-6 text-blue-600 mx-auto" />
                            <h3 className="font-heading text-base font-semibold text-slate-900 mt-3">
                                Configure inputs and run
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Output is summary + pain points + campaign angles.
                            </p>
                        </div>
                    )}
                    {loading && (
                        <div className="space-y-3">
                            <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
                            <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
                            <div className="h-40 bg-slate-100 rounded-xl animate-pulse" />
                        </div>
                    )}
                    {out && (
                        <>
                            <Block title="Market summary" icon={Compass} data-testid="research-summary">
                                <p className="text-sm text-slate-700 leading-relaxed">
                                    {out.summary}
                                </p>
                            </Block>

                            <Block title="Customer pain points" icon={Target}>
                                <ul className="space-y-2 text-sm text-slate-700" data-testid="research-pain-points">
                                    {out.pain_points.map((p, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-orange-500" />
                                            {p}
                                        </li>
                                    ))}
                                </ul>
                            </Block>

                            <Block title="Messaging opportunities" icon={MessageCircle}>
                                <ul className="space-y-2 text-sm text-slate-700">
                                    {out.messaging_opportunities.map((p, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-600" />
                                            {p}
                                        </li>
                                    ))}
                                </ul>
                            </Block>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Block title="Campaign angles" icon={Target}>
                                    <ul className="space-y-2 text-sm text-slate-700">
                                        {out.campaign_angles.map((p, i) => (
                                            <li key={i} className="bg-blue-50/40 border border-blue-100 rounded-md px-3 py-2">
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                </Block>
                                <Block title="Content ideas" icon={FileText}>
                                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                                        {out.content_ideas.map((p, i) => (
                                            <li key={i}>{p}</li>
                                        ))}
                                    </ul>
                                </Block>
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

function Block({ title, icon: Icon, children }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
                <Icon className="h-4 w-4 text-blue-600" />
                <h3 className="font-heading text-base font-semibold text-slate-900">
                    {title}
                </h3>
            </div>
            {children}
        </div>
    );
}
