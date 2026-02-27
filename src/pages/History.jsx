import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getScans, deleteScan, downloadPdf } from "@/lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, LineChart, Download } from "lucide-react";
import { format } from "date-fns";

export default function History() {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchScans();
    }, []);

    const fetchScans = async () => {
        try {
            const data = await getScans();
            setScans(data);
        } catch (err) {
            console.error("Failed to fetch scans", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this scan record?")) return;
        try {
            await deleteScan(id);
            setScans(scans.filter(s => s.id !== id));
        } catch (err) {
            console.error("Failed to delete scan", err);
        }
    };

    const handleDownload = async (id) => {
        try {
            await downloadPdf(id);
        } catch (err) {
            console.error("Failed to download PDF for historic scan", err);
            alert("No global stats found to generate a PDF for this scan.");
        }
    };

    return (
        <div className="p-8 w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Scan History</h1>
                <p className="text-muted-foreground mt-1">Review your past load testing results.</p>
            </div>

            <div className="border rounded-xl bg-card mt-6 shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Domain</TableHead>
                            <TableHead className="text-right">Requests</TableHead>
                            <TableHead className="text-right">Failures</TableHead>
                            <TableHead className="text-right">Avg RPS</TableHead>
                            <TableHead className="text-right">P95 (ms)</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    Loading history...
                                </TableCell>
                            </TableRow>
                        ) : scans.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No scans found. Run your first test from the Scan view.
                                </TableCell>
                            </TableRow>
                        ) : (
                            scans.map((scan) => (
                                <TableRow key={scan.id} className="group transition-colors hover:bg-muted/30">
                                    <TableCell className="font-medium">
                                        {format(new Date(scan.created_at), "MMM d, yyyy HH:mm")}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground truncate max-w-[200px]" title={scan.domain}>
                                        {scan.domain}
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-sm">{scan.total_requests}</TableCell>
                                    <TableCell className="text-right">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${scan.failures > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                            {scan.failures} ({scan.error_rate}%)
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-sm">{(scan.avg_rps ?? 0).toFixed(1)}</TableCell>
                                    <TableCell className="text-right font-mono text-sm">{(scan.p95_latency ?? 0).toFixed(1)}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="outline" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" asChild title="View Detailed Graphs">
                                            <Link to={`/history/${scan.id}`}>
                                                <LineChart className="h-4 w-4" />
                                            </Link>
                                        </Button>

                                        <Button variant="outline" size="icon" className="h-8 w-8 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50" onClick={() => handleDownload(scan.id)} title="Download PDF Report">
                                            <Download className="h-4 w-4" />
                                        </Button>

                                        <Button variant="outline" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(scan.id)} title="Delete Scan">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
