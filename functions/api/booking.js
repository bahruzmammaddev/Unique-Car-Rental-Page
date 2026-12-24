const JSON_HEADERS = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
};

const json = (payload, status = 200, extraHeaders = {}) =>
    new Response(JSON.stringify(payload), {
        status,
        headers: { ...JSON_HEADERS, ...extraHeaders },
    });

const isNonEmptyString = (value, maxLength = 200) =>
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength;

const isValidDate = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const makeReference = () => {
    const random = crypto.getRandomValues(new Uint8Array(3));
    const code = Array.from(random, (byte) =>
        byte.toString(16).padStart(2, "0"),
    )
        .join("")
        .toUpperCase();
    return `UNQ-${Date.now().toString(36).slice(-4).toUpperCase()}-${code}`;
};

export async function onRequest(context) {
    const { request, env } = context;

    if (request.method !== "POST") {
        return json(
            { ok: false, message: "Metod dəstəklənmir." },
            405,
            { Allow: "POST" },
        );
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 20_000) {
        return json({ ok: false, message: "Sorğu çox böyükdür." }, 413);
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
        return json(
            { ok: false, message: "Yanlış sorğu formatı." },
            415,
        );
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

    // Honeypot sahəsi botlar üçündür
    if (typeof body.company === "string" && body.company.trim() !== "") {
        return json({ ok: false, message: "Sorğu qəbul edilmədi." }, 400);
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const car = typeof body.car === "string" ? body.car.trim() : "";
    const pickup = typeof body.pickup === "string" ? body.pickup.trim() : "";
    const returnDate =
        typeof body.returnDate === "string" ? body.returnDate.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!isNonEmptyString(name, 80) || name.length < 2) {
        return json(
            { ok: false, message: "Ad və soyad düzgün deyil." },
            400,
        );
    }

    const digits = phone.replace(/\D/g, "");
    if (
        !/^[+()\d\s-]{7,25}$/.test(phone) ||
        digits.length < 7 ||
        digits.length > 15
    ) {
        return json(
            { ok: false, message: "Telefon nömrəsi düzgün deyil." },
            400,
        );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return json({ ok: false, message: "E-poçt ünvanı düzgün deyil." }, 400);
    }
    if (email.length > 254) {
        return json({ ok: false, message: "E-poçt ünvanı çox uzundur." }, 400);
    }

    if (!isNonEmptyString(car, 100)) {
        return json({ ok: false, message: "Avtomobil seçilməyib." }, 400);
    }

    if (!isValidDate(pickup) || !isValidDate(returnDate)) {
        return json({ ok: false, message: "Tarixlər düzgün deyil." }, 400);
    }

    const yesterday = new Date(Date.now() - 86_400_000)
        .toISOString()
        .slice(0, 10);
    if (pickup < yesterday) {
        return json(
            { ok: false, message: "Götürmə tarixi keçmişdə ola bilməz." },
            400,
        );
    }
    if (returnDate <= pickup) {
        return json(
            {
                ok: false,
                message: "Qaytarma tarixi götürmə tarixindən sonra olmalıdır.",
            },
            400,
        );
    }

    if (message.length > 500) {
        return json({ ok: false, message: "Qeyd çox uzundur." }, 400);
    }

    if (!env.UNIQUE_DATA) {
        return json(
            {
                ok: false,
                message:
                    "Rezervasiya xidməti hazırda əlçatan deyil. Zəhmət olmasa sonra yenidən cəhd edin.",
            },
            503,
        );
    }

    const reference = makeReference();
    const record = {
        name,
        phone,
        email,
        car,
        pickup,
        returnDate,
        message,
        createdAt: new Date().toISOString(),
    };

    try {
        await env.UNIQUE_DATA.put(
            `booking:${reference}`,
            JSON.stringify(record),
            { expirationTtl: 60 * 60 * 24 * 90 },
        );
    } catch (error) {
        console.error("booking storage error", error);
        return json(
            { ok: false, message: "Sorğu yadda saxlanıla bilmədi." },
            500,
        );
    }

    return json(
        {
            ok: true,
            reference,
            message: "Rezervasiya sorğunuz qeydə alındı.",
        },
        201,
    );
}
