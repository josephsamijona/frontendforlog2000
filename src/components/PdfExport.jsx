import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FileText, Loader2 } from "lucide-react"
import { downloadPdf } from "@/lib/api"

export default function PdfExport({ disabled = false }) {
    const [loading, setLoading] = useState(false)

    function handleDownload() {
        setLoading(true)
        downloadPdf()
        setTimeout(() => setLoading(false), 2000)
    }

    return (
        <Button
            variant="outline"
            onClick={handleDownload}
            disabled={loading || disabled}
            className="gap-2"
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <FileText className="h-4 w-4" />
            )}
            {loading ? "Génération…" : "Télécharger le rapport PDF"}
        </Button>
    )
}
