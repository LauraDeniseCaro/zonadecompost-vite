// api/notificar.js (Vercel Serverless Function)
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Método no permitido" });
    }

    try {
        const { clienteIds, titulo, mensaje } = req.body || {};

        if (!Array.isArray(clienteIds) || clienteIds.length === 0) {
            return res.status(400).json({ error: "No se recibieron clienteIds válidos." });
        }

        const appId = process.env.ONESIGNAL_APP_ID;
        const apiKey = process.env.ONESIGNAL_REST_API_KEY;

        if (!appId || !apiKey) {
            return res.status(500).json({ error: "Faltan variables de entorno de OneSignal en Vercel." });
        }

        const respuesta = await fetch("https://api.onesignal.com/notifications", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Key ${apiKey}`
            },
            body: JSON.stringify({
                app_id: appId,
                target_channel: "push",
                include_aliases: {
                    external_id: [...new Set(clienteIds.map(String))]
                },
                headings: {
                    es: titulo || "Zona de Compost",
                    en: titulo || "Zona de Compost"
                },
                contents: {
                    es: mensaje || "🌱 Hola! Hoy vamos a pasar a cambiar el balde de orgánicos 🪣🌿 Podés revisar el horario que elegiste con tu usuario en la app.",
                    en: mensaje || "🌱 Hola! Hoy vamos a pasar a cambiar el balde de orgánicos 🪣🌿 Podés revisar el horario que elegiste con tu usuario en la app."
                },
                url: "https://zonadecompost.vercel.app/cliente.html"
            })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            return res.status(respuesta.status).json({ error: "Error de OneSignal", detalle: data });
        }

        return res.status(200).json({ ok: true, resultado: data });
    } catch (error) {
        console.error("Error en /api/notificar:", error);
        return res.status(500).json({ error: "Error interno al enviar la notificación." });
    }
}