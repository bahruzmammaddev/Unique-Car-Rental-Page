const JSON_HEADERS = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
};

const json = (payload, status = 200, extraHeaders = {}) =>
    new Response(JSON.stringify(payload), {
        status,
        headers: { ...JSON_HEADERS, ...extraHeaders },
    });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function onRequest({ request, env }) {
    if (request.method !== "POST") {
        return json(
            { ok: false, message: "Metod dəstəklənmir." },
            405,
            { Allow: "POST" },
        );
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 10_000) {
        return json({ ok: false, message: "Sorğu çox böyükdür." }, 413);
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
        return json({ ok: false, message: "Yanlış sorğu formatı." }, 415);
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return json({ ok: false, message: "Sorğu oxuna bilmədi." }, 400);
    }

    if (!body || typeof body !== "object") {
        return json({ ok: false, message: "Sorğu oxuna bilmədi." }, 400);
    }

    const email =
        typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const source = ["footer", "app", "site"].includes(body.source)
        ? body.source
        : "site";

    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
        return json(
            { ok: false, message: "Düzgün e-poçt ünvanı daxil edin." },
            400,
        );
    }

    if (!env.UNIQUE_DATA) {
        return json(
            {
                ok: false,
                message:
                    "Abunəlik xidməti hazırda əlçatan deyil. Zəhmət olmasa sonra yenidən cəhd edin.",
            },
            503,
        );
    }

    try {
        const existing = await env.UNIQUE_DATA.get(`subscriber:${email}`);
        if (existing) {
            return json({
                ok: true,
                message: "Siz artıq abunəsiniz. Təşəkkürlər!",
            });
        }

        await env.UNIQUE_DATA.put(
            `subscriber:${email}`,
            JSON.stringify({
                email,
                source,
                createdAt: new Date().toISOString(),
            }),
        );
    } catch (error) {
        console.error("subscribe storage error", error);
        return json(
            { ok: false, message: "Abunəlik yadda saxlanıla bilmədi." },
            500,
        );
    }

    return json(
        {
            ok: true,
            message: "Abunəliyiniz qeydə alındı. Təşəkkürlər!",
        },
        201,
    );
}
