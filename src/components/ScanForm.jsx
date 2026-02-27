import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Activity, Globe, Clock, Users } from "lucide-react"

const PALIERS = [
    { users: 1, label: "Palier 1", duration: "30s" },
    { users: 20, label: "Palier 2", duration: "30s" },
    { users: 50, label: "Palier 3", duration: "30s" },
    { users: 100, label: "Palier 4", duration: "30s" },
    { users: 500, label: "Palier 5", duration: "30s" },
]

export default function ScanForm({ onStart, isRunning, error: networkError = "" }) {
    const [domain, setDomain] = useState("")
    const [error, setError] = useState("")

    function validate(value) {
        try {
            const url = value.startsWith("http") ? value : `https://${value}`
            new URL(url)
            return url
        } catch {
            return null
        }
    }

    function handleSubmit(e) {
        e.preventDefault()
        const url = validate(domain)
        if (!url) {
            setError("Entrez un domaine valide, ex: example.com")
            return
        }
        setError("")
        onStart(url)
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
            <div className="w-full max-w-2xl space-y-8">
                {/* Header */}
                <div className="text-center space-y-2">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Activity className="h-8 w-8" />
                        <h1 className="text-3xl font-bold tracking-tight">LoadTest Dashboard</h1>
                    </div>
                    <p className="text-muted-foreground text-base">
                        Test de charge automatique en mode Black Box — zéro configuration requise
                    </p>
                </div>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5" />
                            Domaine cible
                        </CardTitle>
                        <CardDescription>
                            Entrez l&apos;URL du site à tester. Le crawler découvrira automatiquement les pages.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="flex gap-3">
                                <Input
                                    placeholder="https://example.com"
                                    value={domain}
                                    onChange={(e) => setDomain(e.target.value)}
                                    disabled={isRunning}
                                    className="flex-1 font-mono"
                                />
                                <Button type="submit" disabled={isRunning || !domain.trim()}>
                                    {isRunning ? "Test en cours…" : "Lancer le test"}
                                </Button>
                            </div>
                            {error && <p className="text-sm text-destructive">{error}</p>}
                            {networkError && <p className="text-sm text-destructive">{networkError}</p>}
                        </form>
                    </CardContent>
                </Card>

                {/* Paliers summary */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm font-medium">
                            <Users className="h-4 w-4" />
                            Montée en charge — 5 paliers · 150 secondes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end gap-1 h-16">
                            {PALIERS.map((p, i) => (
                                <div key={i} className="flex flex-col items-center gap-1 flex-1">
                                    <span className="text-xs text-muted-foreground font-mono">{p.users}</span>
                                    <div
                                        className="w-full rounded-sm bg-foreground/10 border border-border"
                                        style={{ height: `${(p.users / 500) * 48 + 8}px` }}
                                    />
                                    <span className="text-xs text-muted-foreground">{p.duration}</span>
                                </div>
                            ))}
                        </div>
                        <Separator className="my-3" />
                        <div className="flex items-center gap-2 flex-wrap">
                            {PALIERS.map((p, i) => (
                                <Badge key={i} variant="outline" className="text-xs font-mono">
                                    {p.label} · {p.users} users
                                </Badge>
                            ))}
                            <Badge variant="secondary" className="ml-auto flex items-center gap-1 text-xs">
                                <Clock className="h-3 w-3" />
                                ~2min 30s
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
