import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inquiry from "./pages/Inquiry";
import MarketingContent from "./pages/MarketingContent";
import Leads from "./pages/Leads";
import BrandVoice from "./pages/BrandVoice";
import PromptLibrary from "./pages/PromptLibrary";
import MarketResearch from "./pages/MarketResearch";
import Recommendations from "./pages/Recommendations";
import WorkflowPage from "./pages/Workflow";
import "./App.css";

function LoginRoute() {
    const { user } = useAuth();
    if (user) return <Navigate to="/" replace />;
    return <Login />;
}

function App() {
    return (
        <div className="App">
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<LoginRoute />} />
                        <Route
                            element={
                                <ProtectedRoute>
                                    <AppLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/inquiry" element={<Inquiry />} />
                            <Route path="/content" element={<MarketingContent />} />
                            <Route path="/leads" element={<Leads />} />
                            <Route path="/brand-voice" element={<BrandVoice />} />
                            <Route path="/prompts" element={<PromptLibrary />} />
                            <Route path="/research" element={<MarketResearch />} />
                            <Route path="/recommendations" element={<Recommendations />} />
                            <Route path="/workflow" element={<WorkflowPage />} />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Route>
                    </Routes>
                </BrowserRouter>
                <Toaster richColors position="top-right" />
            </AuthProvider>
        </div>
    );
}

export default App;
