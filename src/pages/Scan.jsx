import { useState, useEffect, useRef, useCallback } from "react"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity, RotateCcw, Square } from "lucide-react"

import ScanForm from "@/components/ScanForm"
import LogViewer from "@/components/LogViewer"
import StatsCards from "@/components/StatsCards"
import Charts from "@/components/Charts"
import UrlTable from "@/components/UrlTable"
import PdfExport from "@/components/PdfExport"

import { startScan, stopScan, getStats, getStatus, connectLogs } from "@/lib/api"

export default function Dashboard() {
  const [phase, setPhase] = useState("idle")   // idle | running | done
  const [status, setStatus] = useState("idle")
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState(null)
  const [domain, setDomain] = useState("")
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState("")
  const wsRef = useRef(null)
  const timerRef = useRef(null)
  // Fix D: flag pour ignorer le "idle" initial du WS quand on vient de lancer un test
  const ignoringInitialIdleRef = useRef(false)
  // Ref pour lire la phase courante dans les closures (setTimeout, etc.)
  const phaseRef = useRef("idle")

  const startTimer = useCallback(() => {
    setElapsed(0)
    timerRef.current = setInterval(() => {
      setElapsed((e) => e + 1)
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const closeWs = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
  }, [])

  // Fix F: au montage, vérifier si un test est déjà en cours côté backend
  useEffect(() => {
    getStatus()
      .then((data) => {
        if (data.status && data.status !== "idle") {
          // Un test est en cours, on se reconnecte
          setDomain(data.domain || "")
          setPhase("running")
          setStatus(data.status)
          const ws = connectLogs(
            (line) => setLogs((prev) => [...prev, line]),
            (s) => handleStatusUpdate(s)
          )
          wsRef.current = ws
        }
      })
      .catch(() => {
        // Backend non joignable au démarrage — on reste sur idle
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Fix D + H: gestionnaire centralisé des changements de status WS
  const handleStatusUpdate = useCallback((s) => {
    // Ignorer le "idle" envoyé par le backend lors de la connexion initiale
    // si on vient de lancer un test (le backend n'a pas encore changé son état)
    if (s === "idle" && ignoringInitialIdleRef.current) {
      ignoringInitialIdleRef.current = false
      return
    }

    setStatus(s)

    // Fix H: le timer démarre uniquement quand le vrai test de charge commence
    if (s === "running") {
      startTimer()
    }

    if (s === "done" || s === "error") {
      stopTimer()
      setPhase("done"); phaseRef.current = "done"
      // Fix G: petit délai pour laisser le backend finir d'écrire les CSV
      setTimeout(() => {
        getStats()
          .then((data) => { if (!data.error) setStats(data) })
          .catch(() => { })
      }, 800)
    }
  }, [startTimer, stopTimer])

  async function handleStart(url) {
    setDomain(url)
    setLogs([])
    setStats(null)
    setError("")
    setElapsed(0)

    // Fix D: le prochain message "idle" du WS doit être ignoré
    ignoringInitialIdleRef.current = true

    // Connexion WS avant le lancement du scan
    const ws = connectLogs(
      (line) => setLogs((prev) => [...prev, line]),
      (s) => handleStatusUpdate(s)
    )
    wsRef.current = ws

    // Fix E: gestion des erreurs réseau sur startScan
    try {
      setPhase("running"); phaseRef.current = "running"
      setStatus("crawling")
      await startScan(url)
    } catch (err) {
      ignoringInitialIdleRef.current = false
      closeWs()
      setPhase("idle"); phaseRef.current = "idle"
      setStatus("idle")
      setError("Impossible de joindre le backend. Vérifiez qu'il est lancé sur le port 8000.")
    }
  }

  async function handleStop() {
    // Fix E: gestion erreur sur stopScan
    try {
      await stopScan()
    } catch (_) { }

    // Fix G: le WS reste ouvert — handleStatusUpdate recevra "done"/"error" naturellement
    // quand le thread Locust finit de s'arrêter et broadcaste le statut final.
    // Fallback : si aucun message n'arrive dans 4s, on bascule manuellement.
    setTimeout(async () => {
      if (phaseRef.current === "running") {
        stopTimer()
        closeWs()
        setStatus("idle")
        try {
          const data = await getStats()
          if (!data.error) setStats(data)
        } catch (_) { }
        setPhase("done")
        phaseRef.current = "done"
      }
    }, 4000)
  }

  function handleReset() {
    stopTimer()
    closeWs()
    setPhase("idle"); phaseRef.current = "idle"
    setStatus("idle")
    setLogs([])
    setStats(null)
    setDomain("")
    setElapsed(0)
    setError("")
    ignoringInitialIdleRef.current = false
  }

  // Cleanup on unmount
  useEffect(() => () => { stopTimer(); closeWs() }, [stopTimer, closeWs])

  const isRunning = phase === "running"
  const isDone = phase === "done"

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top nav */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            <span className="font-semibold text-sm">LoadTest Dashboard</span>
            {domain && (
              <>
                <Separator orientation="vertical" className="h-4" />
                <span className="text-muted-foreground text-xs font-mono truncate max-w-[200px]">
                  {domain}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isRunning && (
              <Badge variant="outline" className="gap-1 text-xs animate-pulse">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block" />
                {status}
              </Badge>
            )}
            {isDone && (
              <Badge variant="secondary" className="text-xs">Terminé</Badge>
            )}
            {isRunning && (
              <Button variant="outline" size="sm" onClick={handleStop} className="gap-1.5 h-8 text-xs">
                <Square className="h-3 w-3" /> Arrêter
              </Button>
            )}
            {(isDone || isRunning) && (
              <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1.5 h-8 text-xs">
                <RotateCcw className="h-3 w-3" /> Nouveau test
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* IDLE: show form */}
        {phase === "idle" && (
          <ScanForm onStart={handleStart} isRunning={isRunning} error={error} />
        )}

        {/* RUNNING: logs + stats */}
        {isRunning && (
          <div className="space-y-6">
            <LogViewer logs={logs} status={status} elapsedSeconds={elapsed} />
          </div>
        )}

        {/* DONE: full dashboard */}
        {isDone && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Résultats du test</h2>
                <p className="text-muted-foreground text-sm">{domain}</p>
              </div>
              {/* Fix I: bouton PDF désactivé si pas de stats */}
              <PdfExport disabled={!stats} />
            </div>

            <StatsCards stats={stats} />

            <Tabs defaultValue="charts">
              <TabsList>
                <TabsTrigger value="charts">Graphiques</TabsTrigger>
                <TabsTrigger value="logs">Logs</TabsTrigger>
                <TabsTrigger value="urls">Détail URLs</TabsTrigger>
              </TabsList>

              <TabsContent value="charts" className="mt-4">
                {stats ? (
                  <Charts stats={stats} />
                ) : (
                  <p className="text-muted-foreground text-sm">Aucune donnée de graphique disponible.</p>
                )}
              </TabsContent>

              <TabsContent value="logs" className="mt-4">
                <LogViewer logs={logs} status="done" elapsedSeconds={elapsed} />
              </TabsContent>

              <TabsContent value="urls" className="mt-4">
                {stats ? (
                  <UrlTable stats={stats} />
                ) : (
                  <p className="text-muted-foreground text-sm">Aucune donnée d'URL disponible.</p>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </div>
  )
}
