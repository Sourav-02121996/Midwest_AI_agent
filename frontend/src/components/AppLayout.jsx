import React from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Inbox,
    Sparkles,
    Users,
    ShieldCheck,
    Library,
    Compass,
    FileText,
    Workflow,
    LogOut,
    Filter,
    Search,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Input } from "./ui/input";

const NAV = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, id: "nav-dashboard" },
    { to: "/inquiry", label: "Inquiry Assistant", icon: Inbox, id: "nav-inquiry" },
    { to: "/content", label: "Marketing Content", icon: Sparkles, id: "nav-content" },
    { to: "/leads", label: "Lead Qualification", icon: Users, id: "nav-leads" },
    { to: "/brand-voice", label: "Brand Voice", icon: ShieldCheck, id: "nav-brand" },
    { to: "/prompts", label: "Prompt Library", icon: Library, id: "nav-prompts" },
    { to: "/research", label: "Market Research", icon: Compass, id: "nav-research" },
    { to: "/recommendations", label: "Leadership", icon: FileText, id: "nav-recs" },
    { to: "/workflow", label: "AI Workflow", icon: Workflow, id: "nav-workflow" },
];

function PageTitle() {
    const loc = useLocation();
    const item = NAV.find((n) =>
        n.end ? loc.pathname === n.to : loc.pathname.startsWith(n.to) && n.to !== "/"
    );
    return (
        <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Midwest Filtration
            </span>
            <h1
                className="font-heading text-lg font-semibold text-slate-900"
                data-testid="topbar-page-title"
            >
                {item ? item.label : "Dashboard"}
            </h1>
        </div>
    );
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    return (
        <div className="min-h-screen flex bg-slate-50 text-slate-900">
            {/* Sidebar */}
            <aside
                className="hidden md:flex w-64 flex-shrink-0 flex-col bg-slate-900 text-slate-200"
                data-testid="app-sidebar"
            >
                <div className="px-6 py-6 flex items-center gap-3 border-b border-slate-800">
                    <div className="h-9 w-9 rounded-md bg-blue-600 flex items-center justify-center">
                        <Filter className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <div className="font-heading text-base font-semibold text-white leading-tight">
                            Growth Copilot
                        </div>
                        <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                            Midwest Filtration
                        </div>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-0.5">
                    {NAV.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                data-testid={item.id}
                                className={({ isActive }) =>
                                    [
                                        "group flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200",
                                        isActive
                                            ? "bg-blue-600/15 text-white border-l-2 border-blue-500 pl-[10px] font-medium"
                                            : "text-slate-300 hover:bg-slate-800 hover:text-white border-l-2 border-transparent",
                                    ].join(" ")
                                }
                            >
                                <Icon className="h-4 w-4 flex-shrink-0" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-800 p-4 flex items-center gap-3">
                    <img
                        src="https://images.unsplash.com/photo-1652471943570-f3590a4e52ed?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwzfHxidXNpbmVzcyUyMHByb2Zlc3Npb25hbCUyMGhlYWRzaG90fGVufDB8fHx8MTc3ODY0MDUwOXww&ixlib=rb-4.1.0&q=85"
                        alt="avatar"
                        className="h-9 w-9 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate" data-testid="sidebar-user-name">
                            {user?.name || "Demo User"}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
                    </div>
                    <button
                        onClick={logout}
                        data-testid="logout-button"
                        className="p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Sign out"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200 h-16 flex items-center px-6 gap-4">
                    <PageTitle />
                    <div className="ml-auto flex items-center gap-3">
                        <div className="hidden lg:flex relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Search leads, prompts, content…"
                                className="pl-9 w-80 h-9 bg-slate-50 border-slate-200"
                                data-testid="topbar-search"
                            />
                        </div>
                        <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 border border-slate-200 rounded-md px-2.5 py-1.5 bg-white">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            AI models nominal
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto px-6 py-8" data-testid="app-main">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
