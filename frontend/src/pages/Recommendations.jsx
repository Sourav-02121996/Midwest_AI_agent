import React, { useEffect, useState } from "react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { TrendingUp, Sparkles, Target, ArrowRight, Download, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { jsPDF } from "jspdf";
import { toast } from "sonner";

const diffColor = (d) =>
    d === "Low"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : d === "Medium"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-orange-50 text-orange-700 border-orange-200";

export default function Recommendations() {
    const [recs, setRecs] = useState([]);
    const [exporting, setExporting] = useState(false);
    useEffect(() => {
        api.get("/recommendations").then((r) => setRecs(r.data));
    }, []);

    async function exportPDF() {
        if (!recs.length) return;
        setExporting(true);
        try {
            const doc = new jsPDF({ unit: "pt", format: "letter" });
            const W = doc.internal.pageSize.getWidth();
            const H = doc.internal.pageSize.getHeight();
            const M = 56;
            let y = M;

            // Header band
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, W, 90, "F");
            doc.setTextColor(148, 163, 184);
            doc.setFontSize(8.5);
            doc.text("MIDWEST FILTRATION  ·  AI GROWTH COPILOT", M, 36);
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.text("AI-Driven Recommendations for Leadership", M, 62);
            doc.setTextColor(203, 213, 225);
            doc.setFontSize(9.5);
            doc.text(
                `Prepared ${new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}`,
                M,
                78
            );
            y = 120;

            doc.setTextColor(71, 85, 105);
            doc.setFontSize(10);
            const intro = doc.splitTextToSize(
                "A prioritized roadmap of where AI can move the needle for Midwest's marketing and sales motion in the next 90 days. Each item is paired with the business problem it solves, the recommended AI solution, projected impact, and the immediate next step.",
                W - 2 * M
            );
            doc.text(intro, M, y);
            y += intro.length * 13 + 10;

            recs.forEach((r, idx) => {
                if (y > H - 220) {
                    doc.addPage();
                    y = M;
                }
                // Card border
                const cardTop = y;
                doc.setDrawColor(226, 232, 240);
                doc.setLineWidth(0.5);

                // Number + difficulty badge
                doc.setFillColor(239, 246, 255);
                doc.roundedRect(M, y, 30, 30, 4, 4, "F");
                doc.setTextColor(37, 99, 235);
                doc.setFontSize(11);
                doc.setFont(undefined, "bold");
                doc.text(String(idx + 1).padStart(2, "0"), M + 15, y + 19, { align: "center" });
                doc.setFont(undefined, "normal");

                // Title
                doc.setTextColor(15, 23, 42);
                doc.setFontSize(13);
                doc.setFont(undefined, "bold");
                const titleLines = doc.splitTextToSize(r.title, W - 2 * M - 160);
                doc.text(titleLines, M + 42, y + 14);
                doc.setFont(undefined, "normal");

                // Difficulty
                doc.setFontSize(8.5);
                doc.setTextColor(100, 116, 139);
                doc.text(`${r.difficulty.toUpperCase()} DIFFICULTY`, W - M, y + 14, { align: "right" });

                y += Math.max(38, titleLines.length * 16 + 12);

                const writeField = (label, body, color = [15, 23, 42]) => {
                    doc.setFontSize(8);
                    doc.setTextColor(100, 116, 139);
                    doc.text(label, M + 42, y);
                    y += 10;
                    doc.setFontSize(10);
                    doc.setTextColor(...color);
                    const lines = doc.splitTextToSize(body, W - 2 * M - 42);
                    doc.text(lines, M + 42, y);
                    y += lines.length * 13 + 4;
                };
                writeField("BUSINESS PROBLEM", r.problem);
                writeField("AI SOLUTION", r.solution, [37, 99, 235]);
                writeField("EXPECTED IMPACT", r.impact, [4, 120, 87]);
                writeField("NEXT STEP", r.next_step);

                // Card line separator
                doc.setDrawColor(226, 232, 240);
                doc.line(M, y + 4, W - M, y + 4);
                y += 18;
            });

            // Portfolio strip on a new page if not enough room
            if (y > H - 140) {
                doc.addPage();
                y = M;
            }
            doc.setFillColor(15, 23, 42);
            doc.roundedRect(M, y, W - 2 * M, 90, 8, 8, "F");
            doc.setTextColor(148, 163, 184);
            doc.setFontSize(8.5);
            doc.text("PORTFOLIO VIEW · IF WE RUN ALL SIX IN PARALLEL", M + 20, y + 24);
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(13);
            doc.setFont(undefined, "bold");
            const stats = [
                ["+$1.1M", "Projected ARR uplift"],
                ["32 hrs/wk", "Rep time recovered"],
                ["3 quarters", "Time to full ROI"],
            ];
            const colW = (W - 2 * M - 40) / 3;
            stats.forEach(([n, l], i) => {
                doc.text(n, M + 20 + i * colW, y + 52);
                doc.setFont(undefined, "normal");
                doc.setFontSize(8.5);
                doc.setTextColor(148, 163, 184);
                doc.text(l, M + 20 + i * colW, y + 70);
                doc.setFont(undefined, "bold");
                doc.setFontSize(13);
                doc.setTextColor(255, 255, 255);
            });

            doc.save("Midwest-AI-Growth-Copilot-Leadership-Brief.pdf");
            toast.success("PDF downloaded");
        } catch (e) {
            toast.error("PDF export failed");
        } finally {
            setExporting(false);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in-up" data-testid="recommendations-page">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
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
                <Button
                    onClick={exportPDF}
                    disabled={exporting || !recs.length}
                    className="bg-slate-900 hover:bg-slate-800 text-white"
                    data-testid="recommendations-export-pdf-button"
                >
                    {exporting ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Building PDF…
                        </>
                    ) : (
                        <>
                            <Download className="h-4 w-4 mr-2" />
                            Export brief as PDF
                        </>
                    )}
                </Button>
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
