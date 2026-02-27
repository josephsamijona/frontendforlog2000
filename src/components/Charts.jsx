import {
    Card, CardContent, CardHeader, CardTitle, CardDescription
} from "@/components/ui/card"
import {
    ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent
} from "@/components/ui/chart"
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar,
    PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer
} from "recharts"

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]

// Normalize history timestamps to relative seconds from start
function normalizeHistory(history = []) {
    if (!history.length) return []
    const t0 = history[0].timestamp
    return history.map((row) => ({
        ...row,
        t: Math.round(row.timestamp - t0),
    }))
}

export default function Charts({ stats }) {
    if (!stats) return null

    const history = normalizeHistory(stats.history ?? [])
    const endpoints = (stats.endpoints ?? []).slice(0, 15)

    const global = stats.global ?? {}
    const pieData = [
        { name: "Succès", value: (global.num_requests ?? 0) - (global.num_failures ?? 0) },
        { name: "Échecs", value: global.num_failures ?? 0 },
    ].filter(d => d.value > 0)

    const latencyConfig = {
        median: { label: "Médiane (ms)", color: "var(--chart-1)" },
        p95: { label: "P95 (ms)", color: "var(--chart-2)" },
    }

    const rpsConfig = {
        rps: { label: "RPS", color: "var(--chart-1)" },
        users: { label: "Utilisateurs", color: "var(--chart-2)" },
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Latency over time */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Latence au fil du temps</CardTitle>
                    <CardDescription className="text-xs">Médiane et P95 en millisecondes</CardDescription>
                </CardHeader>
                <CardContent>
                    {history.length > 0 ? (
                        <ChartContainer config={latencyConfig} className="h-[220px]">
                            <LineChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                                <XAxis dataKey="t" tickFormatter={(v) => `${v}s`} tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} unit="ms" />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <ChartLegend content={<ChartLegendContent />} />
                                <Line type="monotone" dataKey="median" dot={false} strokeWidth={2} />
                                <Line type="monotone" dataKey="p95" dot={false} strokeWidth={2} strokeDasharray="4 2" />
                            </LineChart>
                        </ChartContainer>
                    ) : (
                        <p className="text-muted-foreground text-sm text-center py-10">Pas de données historiques</p>
                    )}
                </CardContent>
            </Card>

            {/* RPS + Users over time */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">RPS et utilisateurs actifs</CardTitle>
                    <CardDescription className="text-xs">Requêtes/seconde vs charge simulée</CardDescription>
                </CardHeader>
                <CardContent>
                    {history.length > 0 ? (
                        <ChartContainer config={rpsConfig} className="h-[220px]">
                            <AreaChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                                <XAxis dataKey="t" tickFormatter={(v) => `${v}s`} tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <ChartLegend content={<ChartLegendContent />} />
                                <Area type="monotone" dataKey="rps" fillOpacity={0.3} strokeWidth={2} />
                                <Area type="monotone" dataKey="users" fillOpacity={0.15} strokeWidth={2} />
                            </AreaChart>
                        </ChartContainer>
                    ) : (
                        <p className="text-muted-foreground text-sm text-center py-10">Pas de données historiques</p>
                    )}
                </CardContent>
            </Card>

            {/* Response time per endpoint */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Latence P95 par URL</CardTitle>
                    <CardDescription className="text-xs">Top {endpoints.length} endpoints</CardDescription>
                </CardHeader>
                <CardContent>
                    {endpoints.length > 0 ? (
                        <ChartContainer config={{ p95: { label: "P95 (ms)", color: "var(--chart-1)" } }} className="h-[220px]">
                            <BarChart data={endpoints} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                                <XAxis type="number" tick={{ fontSize: 10 }} unit="ms" />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    tick={{ fontSize: 9 }}
                                    width={130}
                                    tickFormatter={(v) => v.length > 22 ? v.slice(0, 22) + "…" : v}
                                />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="p95" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ChartContainer>
                    ) : (
                        <p className="text-muted-foreground text-sm text-center py-10">Pas de données par endpoint</p>
                    )}
                </CardContent>
            </Card>

            {/* Success vs Failure pie */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Répartition Succès / Échecs</CardTitle>
                    <CardDescription className="text-xs">Total des requêtes</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                    {pieData.length > 0 ? (
                        <ChartContainer
                            config={{
                                "Succès": { label: "Succès", color: COLORS[0] },
                                "Échecs": { label: "Échecs", color: COLORS[1] },
                            }}
                            className="h-[220px] w-full"
                        >
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={55}
                                    outerRadius={85}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    labelLine={false}
                                >
                                    {pieData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <ChartTooltip content={<ChartTooltipContent />} />
                            </PieChart>
                        </ChartContainer>
                    ) : (
                        <p className="text-muted-foreground text-sm text-center py-10">Pas de données</p>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
