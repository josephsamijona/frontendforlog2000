import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api"
const WS_BASE = import.meta.env.VITE_WS_URL || "ws://localhost:8000"

export const api = axios.create({
    baseURL: BASE,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export async function startScan(domain) {
    const res = await api.post("/scan", { domain })
    return res.data;
}

export async function stopScan() {
    const res = await api.post("/stop")
    return res.data;
}

export async function getStats() {
    const res = await api.get("/stats")
    return res.data;
}

export async function getStatus() {
    const res = await api.get("/status")
    return res.data;
}

export async function getScans() {
    const res = await api.get("/scans");
    return res.data;
}

export async function deleteScan(id) {
    const res = await api.delete(`/scans/${id}`);
    return res.data;
}

/**
 * Connecte un WebSocket /ws/logs avec reconnexion automatique.
 * Le token JWT est passé en query param pour l'authentification.
 * Retourne un objet { close() } pour fermer manuellement.
 */
export function connectLogs(onMessage, onStatus) {
    let ws = null
    let closed = false
    let retries = 0
    const MAX_RETRIES = 3

    function connect() {
        // FIX: Pass JWT token as query param for WebSocket authentication
        const token = localStorage.getItem("token")
        ws = new WebSocket(`${WS_BASE}/ws/logs?token=${token}`)

        ws.onopen = () => {
            retries = 0
        }

        ws.onmessage = (e) => {
            try {
                const msg = JSON.parse(e.data)
                if (msg.type === "log") onMessage(msg.data)
                if (msg.type === "status" && onStatus) onStatus(msg.data)
            } catch (_) { }
        }

        ws.onerror = () => {
            console.warn("WS error")
        }

        ws.onclose = (e) => {
            if (closed) return
            if (retries < MAX_RETRIES) {
                retries++
                const delay = 1000 * retries
                setTimeout(connect, delay)
            }
        }
    }

    connect()

    return {
        close() {
            closed = true
            if (ws) {
                ws.onclose = null
                ws.close()
                ws = null
            }
        }
    }
}

export async function downloadPdf(scanId = null) {
    const urlParam = scanId ? `/report/pdf?scan_id=${scanId}` : '/report/pdf';
    const res = await api.get(urlParam, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'rapport_load_test.pdf');
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
}
