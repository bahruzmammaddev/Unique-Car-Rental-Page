const JSON_HEADERS = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
};

const MESSAGES = {
    az: {
        methodNotAllowed: "Metod dəstəklənmir.",
        tooLarge: "Sorğu çox böyükdür.",
        invalidFormat: "Yanlış sorğu formatı.",
        unreadable: "Sorğu oxuna bilmədi.",
        invalidEmail: "Düzgün e-poçt ünvanı daxil edin.",
        unavailable:
            "Abunəlik xidməti hazırda əlçatan deyil. Zəhmət olmasa sonra yenidən cəhd edin.",
        saveFailed: "Abunəlik yadda saxlanıla bilmədi.",
        alreadySubscribed: "Siz artıq abunəsiniz. Təşəkkürlər!",
        success: "Abunəliyiniz qeydə alındı. Təşəkkürlər!",
    },
    en: {
        methodNotAllowed: "Method not allowed.",
        tooLarge: "Request is too large.",
        invalidFormat: "Invalid request format.",
        unreadable: "Could not read the request.",
        invalidEmail: "Please enter a valid email address.",
        unavailable:
            "Subscription service is currently unavailable. Please try again later.",
        saveFailed: "Could not save the subscription.",
        alreadySubscribed: "You are already subscribed. Thank you!",
        success: "You have been subscribed. Thank you!",
    },
    ru: {
        methodNotAllowed: "Метод не поддерживается.",
        tooLarge: "Запрос слишком большой.",
        invalidFormat: "Неверный формат запроса.",
        unreadable: "Не удалось прочитать запрос.",
        invalidEmail: "Введите корректный адрес электронной почты.",
        unavailable:
            "Сервис подписки сейчас недоступен. Пожалуйста, попробуйте позже.",
        saveFailed: "Не удалось сохранить подписку.",
        alreadySubscribed: "Вы уже подписаны. Спасибо!",
        success: "Вы подписаны. Спасибо!",
    },
};

const SUPPORTED_LOCALES = ["az", "en", "ru"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (payload, status = 200, extraHeaders = {}) =>
    new Response(JSON.stringify(payload), {
        status,
        headers: { ...JSON_HEADERS, ...extraHeaders },
    });

export async function onRequest({ request, env }) {
    const defaultMsg = (key) => MESSAGES.az[key];

    if (request.method !== "POST") {
        return json(
            { ok: false, message: defaultMsg("methodNotAllowed") },
            405,
            { Allow: "POST" },
        );
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 10_000) {
        return json({ ok: false, message: defaultMsg("tooLarge") }, 413);
    }

    if (!request.headers.get("content-type")?.includes("application/json")) {
        return json(
            { ok: false, message: defaultMsg("invalidFormat") },
            415,
        );
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return json({ ok: false, message: defaultMsg("unreadable") }, 400);
    }

    if (!body || typeof body !== "object") {
        return json({ ok: false, message: defaultMsg("unreadable") }, 400);
    }

    const locale = SUPPORTED_LOCALES.includes(body.locale) ? body.locale : "az";
    const msg = (key) => MESSAGES[locale][key];

    const email =
        typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const source = ["footer", "app", "site"].includes(body.source)
        ? body.source
        : "site";

    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
        return json({ ok: false, message: msg("invalidEmail") }, 400);
    }

    if (!env.UNIQUE_DATA) {
        return json({ ok: false, message: msg("unavailable") }, 503);
    }

    try {
        const existing = await env.UNIQUE_DATA.get(`subscriber:${email}`);
        if (existing) {
            return json({
                ok: true,
                message: msg("alreadySubscribed"),
            });
        }

        await env.UNIQUE_DATA.put(
            `subscriber:${email}`,
            JSON.stringify({
                email,
                source,
                locale,
                createdAt: new Date().toISOString(),
            }),
        );
    } catch (error) {
        console.error("subscribe storage error", error);
        return json({ ok: false, message: msg("saveFailed") }, 500);
    }

    return json(
        {
            ok: true,
            message: msg("success"),
        },
        201,
    );
}
