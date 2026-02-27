import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Link2 } from "lucide-react"
import { useState } from "react"

export default function UrlTable({ stats }) {
    const [sortKey, setSortKey] = useState("p95")
    const [sortDir, setSortDir] = useState("desc")

    if (!stats || !stats.endpoints?.length) return null

    const endpoints = [...stats.endpoints].sort((a, b) => {
        const v = (sortDir === "desc" ? -1 : 1)
        return (a[sortKey] - b[sortKey]) * v
    })

    function toggleSort(key) {
        if (sortKey === key) setSortDir(d => d === "desc" ? "asc" : "desc")
        else { setSortKey(key); setSortDir("desc") }
    }

    function SortHeader({ label, col }) {
        const active = sortKey === col
        return (
            <TableHead
                className="cursor-pointer select-none whitespace-nowrap"
                onClick={() => toggleSort(col)}
            >
                {label} {active ? (sortDir === "desc" ? "↓" : "↑") : ""}
            </TableHead>
        )
    }

    function rateColor(rate) {
        if (rate === 0) return "default"
        if (rate < 5) return "secondary"
        return "destructive"
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <Link2 className="h-4 w-4" />
                    Détail par URL
                </CardTitle>
                <CardDescription className="text-xs">
                    {endpoints.length} endpoints testés — cliquez sur un en-tête pour trier
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="min-w-[220px]">URL</TableHead>
                                <SortHeader label="Requêtes" col="requests" />
                                <SortHeader label="Erreurs" col="failures" />
                                <SortHeader label="Médiane" col="median" />
                                <SortHeader label="P95" col="p95" />
                                <SortHeader label="Max" col="max" />
                                <SortHeader label="RPS" col="rps" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {endpoints.map((ep, i) => {
                                const failRate = ep.requests > 0
                                    ? ((ep.failures / ep.requests) * 100).toFixed(1)
                                    : 0
                                return (
                                    <TableRow key={i}>
                                        <TableCell className="font-mono text-xs truncate max-w-[260px]" title={ep.name}>
                                            {ep.name}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">{ep.requests.toLocaleString()}</TableCell>
                                        <TableCell>
                                            {ep.failures > 0 ? (
                                                <Badge variant={rateColor(parseFloat(failRate))} className="text-xs font-mono">
                                                    {ep.failures} ({failRate}%)
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">{ep.median.toFixed(0)} ms</TableCell>
                                        <TableCell className="font-mono text-xs">{ep.p95.toFixed(0)} ms</TableCell>
                                        <TableCell className="font-mono text-xs">{ep.max.toFixed(0)} ms</TableCell>
                                        <TableCell className="font-mono text-xs">{ep.rps.toFixed(1)}</TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
