import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, AlertTriangle, Zap, Clock, CheckCircle } from "lucide-react"

function StatCard({ title, value, subtitle, icon: Icon, color = "" }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className={`h-4 w-4 text-muted-foreground ${color}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold font-mono">{value}</div>
                {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
            </CardContent>
        </Card>
    )
}

export default function StatsCards({ stats }) {
    if (!stats || !stats.global) return null
    const g = stats.global

    const failureRate = g.failure_rate ?? 0
    const hasErrors = failureRate > 0

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
                title="Requêtes totales"
                value={g.num_requests?.toLocaleString() ?? "—"}
                subtitle={`${g.num_failures ?? 0} échecs`}
                icon={Activity}
            />
            <StatCard
                title="Taux d'erreur"
                value={`${failureRate.toFixed(2)}%`}
                subtitle={hasErrors ? "Erreurs détectées" : "Aucune erreur"}
                icon={hasErrors ? AlertTriangle : CheckCircle}
                color={hasErrors ? "text-red-500" : "text-green-500"}
            />
            <StatCard
                title="RPS moyen"
                value={`${(g.rps ?? 0).toFixed(1)}`}
                subtitle="requêtes / seconde"
                icon={Zap}
            />
            <StatCard
                title="Latence P95"
                value={`${(g.p95_response ?? 0).toFixed(0)} ms`}
                subtitle={`Médiane: ${(g.median_response ?? 0).toFixed(0)} ms · Max: ${(g.max_response ?? 0).toFixed(0)} ms`}
                icon={Clock}
            />
        </div>
    )
}
