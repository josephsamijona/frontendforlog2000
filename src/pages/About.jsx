import { Activity, Code, Server, Database, Users, GraduationCap, Github } from "lucide-react";

export default function About() {
    return (
        <div className="p-8 max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="text-center space-y-6">
                <div className="flex justify-center items-center gap-8 mb-4">
                    <img src="/assets/logoisteah.jpg" alt="ISTEAH Logo" className="h-20 w-auto object-contain" />
                    <img src="/assets/synapsbranch.png" alt="SynapseBranch Logo" className="h-20 w-auto object-contain" />
                </div>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    A distributed load-testing orchestration platform built for high-performance service evaluation.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground font-medium pt-4">
                    <GraduationCap className="h-4 w-4" />
                    <span>LOG2000 — Software Engineering | ISTEAH | Assignment 1 | 2026</span>
                </div>
            </div>

            {/* Architecture Overview */}
            <div className="space-y-6">
                <h2 className="text-2xl font-semibold tracking-tight border-b pb-2">Architecture & Features</h2>

                <div className="grid md:grid-cols-3 gap-6 pt-4">
                    {/* Frontend Card */}
                    <div className="group relative rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Code className="h-8 w-8 text-blue-500 mb-4" />
                        <h3 className="font-semibold text-lg mb-2">Modern Frontend</h3>
                        <p className="text-sm text-muted-foreground">
                            Built with React, Vite, and Shadcn UI. Features interactive real-time Recharts, a centralized JWT AuthContext, and robust client-side routing.
                        </p>
                    </div>

                    {/* Backend Card */}
                    <div className="group relative rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-bl from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Server className="h-8 w-8 text-emerald-500 mb-4" />
                        <h3 className="font-semibold text-lg mb-2">Asynchronous Backend</h3>
                        <p className="text-sm text-muted-foreground">
                            FastAPI orchestrates Locust subprocesses concurrently via asyncio. Streams live system logs and test metrics to the client over WebSockets.
                        </p>
                    </div>

                    {/* Database Card */}
                    <div className="group relative rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Database className="h-8 w-8 text-orange-500 mb-4" />
                        <h3 className="font-semibold text-lg mb-2">Data Persistence</h3>
                        <p className="text-sm text-muted-foreground">
                            Motor (async MongoDB driver) securely stores hashed credentials and massive time-series payload data from Locust test completions.
                        </p>
                    </div>
                </div>
            </div>

            {/* Authors Section */}
            <div className="space-y-6 bg-muted/30 p-8 rounded-xl border">
                <div className="flex items-center gap-2 mb-6 border-b pb-2">
                    <Users className="h-6 w-6 text-primary" />
                    <h2 className="text-2xl font-semibold tracking-tight">Team & Authors</h2>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Lead Developer</h4>
                            <p className="text-lg font-semibold">JOSEPH Samuel Jonathan</p>
                            <a href="mailto:isteah.josephsamuel@gmail.com" className="text-sm text-primary hover:underline">
                                isteah.josephsamuel@gmail.com
                            </a>
                        </div>

                        <div className="space-y-1">
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Supervising Instructor</h4>
                            <p className="text-lg font-semibold">Prof. Dupuy Rony Charles</p>
                        </div>
                    </div>

                    <div className="space-y-4 bg-background p-6 rounded-lg border flex flex-col justify-center">
                        <div className="space-y-2">
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Institution</h4>
                            <p className="font-medium text-foreground">
                                Institut des Sciences, des Technologies et des Études Avancées d'Haïti (ISTEAH)
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Made with ❤️ for Software Engineering Assignment 1.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center pb-8 opacity-60 flex flex-col items-center justify-center gap-2">
                <Github className="h-5 w-5" />
                <span className="text-xs font-mono">SynapseBranch © 2026</span>
            </div>
        </div>
    );
}
