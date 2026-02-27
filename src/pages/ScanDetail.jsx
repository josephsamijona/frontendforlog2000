import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import StatsCards from "@/components/StatsCards";
import Charts from "@/components/Charts";
import UrlTable from "@/components/UrlTable";

export default function ScanDetail() {
    const { id } = useParams();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchDetails() {
            try {
                const res = await api.get(`/scans/${id}/details`);
                setStats(res.data);
            } catch (err) {
                setError("Failed to load historical scan details.");
            } finally {
                setLoading(false);
            }
        }

        fetchDetails();
    }, [id]);

    if (loading) {
        return <div className="p-8 flex items-center justify-center animate-pulse">Loading test details...</div>;
    }

    if (error || !stats) {
        return (
            <div className="p-8">
                <Button variant="ghost" asChild className="mb-4">
                    <Link to="/history"><ArrowLeft className="h-4 w-4 mr-2" /> Back to History</Link>
                </Button>
                <div className="p-4 border border-red-200 bg-red-50 text-red-600 rounded-md">
                    {error || "Test data not found."}
                </div>
            </div>
        );
    }

    // `stats` is expected to have `{ global: { ... }, _id: ... }` format as returned by the backend
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center gap-4 border-b pb-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link to="/history"><ArrowLeft className="h-5 w-5" /></Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Scan Report</h1>
                    <p className="text-muted-foreground text-sm">Historical Data Snapshot</p>
                </div>
            </div>

            <StatsCards stats={stats} />

            <div className="mt-8">
                <h3 className="text-lg font-medium mb-4">Performance Graphs</h3>
                <Charts stats={stats} />
            </div>

            <div className="mt-8">
                <h3 className="text-lg font-medium mb-4">Endpoint Breakdowns</h3>
                <UrlTable stats={stats} />
            </div>
        </div>
    );
}
