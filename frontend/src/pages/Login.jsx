import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Filter, Loader2 } from "lucide-react";

export default function Login() {
    const { login, error } = useAuth();
    const [email, setEmail] = useState("demo@midwestfiltration.com");
    const [password, setPassword] = useState("Midwest123!");
    const [submitting, setSubmitting] = useState(false);

    async function onSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        await login(email, password);
        setSubmitting(false);
    }

    return (
        <div className="min-h-screen w-full grid md:grid-cols-2 bg-slate-50">
            {/* Visual side */}
            <div className="relative hidden md:block">
                <img
                    src="https://images.unsplash.com/photo-1771530789155-b1f03fbf82b5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMGluZHVzdHJpYWwlMjBtYW51ZmFjdHVyaW5nJTIwZmFjaWxpdHl8ZW58MHx8fHwxNzc4NjQwNTA5fDA&ixlib=rb-4.1.0&q=85"
                    alt="Industrial facility"
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/70" />
                <div className="absolute inset-0 bg-grain opacity-40" />
                <div className="absolute inset-0 flex flex-col justify-between p-12 text-white">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-md bg-blue-600 flex items-center justify-center">
                            <Filter className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">
                                Midwest Filtration
                            </div>
                            <div className="font-heading text-xl font-semibold leading-tight">
                                AI Growth Copilot
                            </div>
                        </div>
                    </div>
                    <div className="max-w-md space-y-3">
                        <h2 className="font-heading text-3xl font-semibold leading-tight">
                            Built for marketing, sales, and leadership teams
                            running on real manufacturing data.
                        </h2>
                        <p className="text-slate-300 text-sm leading-relaxed">
                            Triage inquiries in seconds, score leads with
                            transparent reasoning, generate on-brand content,
                            and roll trends up to leadership — all in one
                            workspace.
                        </p>
                        <div className="grid grid-cols-3 gap-3 pt-4">
                            <Stat n="21h" l="Avg. response time saved" />
                            <Stat n="87" l="Brand consistency score" />
                            <Stat n="47" l="Inquiries this week" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Form side */}
            <div className="flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-md">
                    <div className="md:hidden flex items-center gap-3 mb-8">
                        <div className="h-10 w-10 rounded-md bg-blue-600 flex items-center justify-center">
                            <Filter className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                                Midwest Filtration
                            </div>
                            <div className="font-heading text-lg font-semibold text-slate-900">
                                AI Growth Copilot
                            </div>
                        </div>
                    </div>

                    <h1 className="font-heading text-3xl font-semibold tracking-tight text-slate-900">
                        Welcome back
                    </h1>
                    <p className="text-slate-500 text-sm mt-1.5">
                        Sign in to your Midwest Filtration workspace.
                    </p>

                    <form className="mt-8 space-y-5" onSubmit={onSubmit} data-testid="login-form">
                        <div className="space-y-2">
                            <Label htmlFor="email">Work email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                data-testid="login-email-input"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                data-testid="login-password-input"
                            />
                        </div>

                        {error && (
                            <div
                                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
                                data-testid="login-error"
                            >
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 text-sm font-medium"
                            data-testid="login-submit-button"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Signing in…
                                </>
                            ) : (
                                "Sign in"
                            )}
                        </Button>

                        <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-md px-3 py-2.5 leading-relaxed">
                            <span className="font-medium text-slate-700">Demo credentials are pre-filled.</span>{" "}
                            Email: demo@midwestfiltration.com · Password: Midwest123!
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

function Stat({ n, l }) {
    return (
        <div>
            <div className="font-heading text-2xl font-bold text-white tabular-nums">{n}</div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-slate-400 mt-0.5">
                {l}
            </div>
        </div>
    );
}
