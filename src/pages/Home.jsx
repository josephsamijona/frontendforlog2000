import { useEffect, useState } from "react";
import { Activity, Globe, Zap, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";

export default function Home() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchSummary() {
            try {
                const res = await api.get('/scans/summary');
                setStats(res.data);
            } catch (error) {
                console.error("Failed to fetch summary stats", error);
            } finally {
                setLoading(false);
            }
        }
        fetchSummary();
    }, []);

    if (loading) {
        return <div className="p-8 flex items-center justify-center animate-pulse">Loading dashboard...</div>;
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Welcome to SynapseBranch</h1>
                <p className="text-muted-foreground mt-2">
                    Review your global stress-testing operations at a glance.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border bg-card text-card-foreground shadow space-y-2 p-6 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex flex-row items-center justify-between space-y-0">
                        <h3 className="tracking-tight text-sm font-medium">Total Scans Run</h3>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="text-2xl font-bold">{stats?.total_scans || 0}</div>
                    <p className="text-xs text-muted-foreground">Historical test executions</p>
                </div>

                <div className="rounded-xl border bg-card text-card-foreground shadow space-y-2 p-6 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex flex-row items-center justify-between space-y-0">
                        <h3 className="tracking-tight text-sm font-medium">Unique Targets</h3>
                        <Globe className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="text-2xl font-bold">{stats?.unique_domains || 0}</div>
                    <p className="text-xs text-muted-foreground">Distinct domain names tested</p>
                </div>

                <div className="rounded-xl border bg-card text-card-foreground shadow space-y-2 p-6 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex flex-row items-center justify-between space-y-0">
                        <h3 className="tracking-tight text-sm font-medium">Avg Request Rate</h3>
                        <Zap className="h-4 w-4 text-yellow-500" />
                    </div>
                    <div className="text-2xl font-bold">{stats?.avg_rps?.toFixed(1) || 0} <span className="text-sm font-normal text-muted-foreground">req/s</span></div>
                    <p className="text-xs text-muted-foreground">Global throughput average</p>
                </div>

                <div className="rounded-xl border bg-card text-card-foreground shadow space-y-2 p-6 transition-all hover:-translate-y-1 hover:shadow-md">
                    <div className="flex flex-row items-center justify-between space-y-0">
                        <h3 className="tracking-tight text-sm font-medium">Global Error Rate</h3>
                        <AlertTriangle className={`h-4 w-4 ${stats?.avg_error_rate > 5 ? 'text-red-500' : 'text-green-500'}`} />
                    </div>
                    <div className="text-2xl font-bold">{stats?.avg_error_rate?.toFixed(2) || 0}%</div>
                    <p className="text-xs text-muted-foreground">Failure across all tests</p>
                </div>
            </div>

            <div className="rounded-xl border bg-muted/20 p-8 flex flex-col items-center justify-center text-center space-y-4">
                <Activity className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="text-lg font-medium">Ready to stress test?</h3>
                <p className="text-muted-foreground max-w-sm">
                    Navigate to the Scan tab in the sidebar to initiate a new distributed load test simulation against your environments.
                </p>
            </div>
        </div>
    );
}
