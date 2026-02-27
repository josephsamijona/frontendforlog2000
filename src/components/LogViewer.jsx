import { useEffect, useRef } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Terminal, Loader2 } from "lucide-react"

const TOTAL_DURATION = 150 // seconds (5 paliers × 30s)

const PALIER_LABELS = [
    "1 utilisateur",
    "20 utilisateurs",
    "50 utilisateurs",
    "100 utilisateurs",
    "500 utilisateurs",
]

function colorize(line) {
    if (line.includes("[ERREUR]") || line.includes("ERROR") || line.includes("ERREUR"))
        return "text-red-500"
    if (line.includes("[TERMINÉ]") || line.includes("TEST TERMINE"))
        return "text-green-500"
    if (line.includes(">>") || line.includes("Palier"))
        return "text-blue-400 font-medium"
    if (line.includes("[CRAWL]") || line.includes("URL") || line.includes("decouvert"))
        return "text-yellow-400"
    if (line.includes("[DÉMARRAGE]") || line.includes("LOAD TEST") || line.includes("DEMARRAGE"))
        return "text-foreground font-bold"
    if (line.includes("[RÉSULTAT]"))
        return "text-green-400 font-medium"
    return "text-muted-foreground"
}

function getCurrentPalier(logs) {
    let current = -1
    for (const log of logs) {
        for (let i = 0; i < PALIER_LABELS.length; i++) {
            if (log.includes(`Palier ${i + 1}`) || log.includes(`${[1, 20, 50, 100, 500][i]} utilisateur`)) {
                current = i
            }
        }
    }
    return current
}

export default function LogViewer({ logs, status, elapsedSeconds }) {
    const bottomRef = useRef(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [logs])

    const progress = Math.min((elapsedSeconds / TOTAL_DURATION) * 100, 100)
    const palier = getCurrentPalier(logs)
    const isRunning = status === "running" || status === "crawling"
    const isDone = status === "done"

    return (
        <div className="space-y-4">
            {/* Progress */}
            <Card>
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium flex items-center gap-2">
                            {isRunning && <Loader2 className="h-4 w-4 animate-spin" />}
                            {status === "crawling" && "Crawl des pages en cours…"}
                            {status === "running" && `Test de charge — ${palier >= 0 ? PALIER_LABELS[palier] : "démarrage…"}`}
                            {isDone && "Test terminé"}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                            {isRunning && (
                                <Badge variant="secondary" className="font-mono text-xs">
                                    {Math.floor(elapsedSeconds)}s / {TOTAL_DURATION}s
                                </Badge>
                            )}
                            <Badge variant={isDone ? "default" : "outline"} className="capitalize text-xs">
                                {status}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pb-3">
                    <Progress value={isDone ? 100 : progress} className="h-2" />
                    {/* Paliers indicator */}
                    <div className="flex gap-1 mt-2">
                        {PALIER_LABELS.map((_, i) => (
                            <div
                                key={i}
                                className={`flex-1 h-1 rounded-full transition-colors duration-500 ${i <= palier ? "bg-foreground" : "bg-border"
                                    }`}
                            />
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Log terminal */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Terminal className="h-4 w-4" />
                        Logs en temps réel
                        <Badge variant="outline" className="ml-auto font-mono text-xs">
                            {logs.length} lignes
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <ScrollArea className="h-[400px] px-4 pb-4">
                        <div className="font-mono text-xs space-y-0.5 pt-2">
                            {logs.length === 0 ? (
                                <p className="text-muted-foreground italic py-4 text-center">
                                    En attente des logs…
                                </p>
                            ) : (
                                logs.map((line, i) => (
                                    <div key={i} className={`leading-5 ${colorize(line)}`}>
                                        <span className="text-muted-foreground/40 mr-2 select-none">
                                            {String(i + 1).padStart(4, "0")}
                                        </span>
                                        {line}
                                    </div>
                                ))
                            )}
                            <div ref={bottomRef} />
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    )
}
