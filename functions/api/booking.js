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
        rejected: "Sorğu qəbul edilmədi.",
        invalidName: "Ad və soyad düzgün deyil.",
        invalidPhone: "Telefon nömrəsi düzgün deyil.",
        invalidEmail: "E-poçt ünvanı düzgün deyil.",
        emailTooLong: "E-poçt ünvanı çox uzundur.",
        carMissing: "Avtomobil seçilməyib.",
        invalidDates: "Tarixlər düzgün deyil.",
        pickupPast: "Götürmə tarixi keçmişdə ola bilməz.",
        returnAfter:
            "Qaytarma tarixi götürmə tarixindən sonra olmalıdır.",
        noteTooLong: "Qeyd çox uzundur.",
        unavailable:
            "Rezervasiya xidməti hazırda əlçatan deyil. Zəhmət olmasa sonra yenidən cəhd edin.",
        saveFailed: "Sorğu yadda saxlanıla bilmədi.",
        success: "Rezervasiya sorğunuz qeydə alındı.",
    },
    en: {
        methodNotAllowed: "Method not allowed.",
        tooLarge: "Request is too large.",
        invalidFormat: "Invalid request format.",
        unreadable: "Could not read the request.",
        rejected: "Request was rejected.",
        invalidName: "Full name is invalid.",
        invalidPhone: "Phone number is invalid.",
        invalidEmail: "Email address is invalid.",
        emailTooLong: "Email address is too long.",
        carMissing: "Please select a car.",
        invalidDates: "Dates are invalid.",
        pickupPast: "Pickup date cannot be in the past.",
        returnAfter: "Return date must be after the pickup date.",
        noteTooLong: "Note is too long.",
        unavailable:
            "Booking service is currently unavailable. Please try again later.",
        saveFailed: "Could not save the request.",
        success: "Your booking request has been received.",
    },
    ru: {
        methodNotAllowed: "Метод не поддерживается.",
        tooLarge: "Запрос слишком большой.",
        invalidFormat: "Неверный формат запроса.",
        unreadable: "Не удалось прочитать запрос.",
        rejected: "Запрос отклонён.",
        invalidName: "Имя и фамилия указаны неверно.",
        invalidPhone: "Номер телефона указан неверно.",
        invalidEmail: "Адрес электронной почты указан неверно.",
        emailTooLong: "Адрес электронной почты слишком длинный.",
        carMissing: "Автомобиль не выбран.",
        invalidDates: "Даты указаны неверно.",
        pickupPast: "Дата получения не может быть в прошлом.",
        returnAfter: "Дата возврата должна быть позже даты получения.",
        noteTooLong: "Заметка слишком длинная.",
        unavailable:
            "Сервис бронирования сейчас недоступен. Пожалуйста, попробуйте позже.",
        saveFailed: "Не удалось сохранить запрос.",
        success: "Ваш запрос на бронирование зарегистрирован.",
    },
};

const SUPPORTED_LOCALES = ["az", "en", "ru"];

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
    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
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
    const defaultMsg = (key) => MESSAGES.az[key];

    if (request.method !== "POST") {
        return json(
            { ok: false, message: defaultMsg("methodNotAllowed") },
            405,
            { Allow: "POST" },
        );
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 20_000) {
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

    // Honeypot sahəsi botlar üçündür
    if (typeof body.company === "string" && body.company.trim() !== "") {
        return json({ ok: false, message: msg("rejected") }, 400);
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
        return json({ ok: false, message: msg("invalidName") }, 400);
    }

    const digits = phone.replace(/\D/g, "");
    if (
        !/^[+()\d\s-]{7,25}$/.test(phone) ||
        digits.length < 7 ||
        digits.length > 15
    ) {
        return json({ ok: false, message: msg("invalidPhone") }, 400);
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return json({ ok: false, message: msg("invalidEmail") }, 400);
    }
    if (email.length > 254) {
        return json({ ok: false, message: msg("emailTooLong") }, 400);
    }

    if (!isNonEmptyString(car, 100)) {
        return json({ ok: false, message: msg("carMissing") }, 400);
    }

    if (!isValidDate(pickup) || !isValidDate(returnDate)) {
        return json({ ok: false, message: msg("invalidDates") }, 400);
    }

    const yesterday = new Date(Date.now() - 86_400_000)
        .toISOString()
        .slice(0, 10);
    if (pickup < yesterday) {
        return json({ ok: false, message: msg("pickupPast") }, 400);
    }
    if (returnDate <= pickup) {
        return json({ ok: false, message: msg("returnAfter") }, 400);
    }

    if (message.length > 500) {
        return json({ ok: false, message: msg("noteTooLong") }, 400);
    }

    if (!env.UNIQUE_DATA) {
        return json({ ok: false, message: msg("unavailable") }, 503);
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
        locale,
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
        return json({ ok: false, message: msg("saveFailed") }, 500);
    }

    return json(
        {
            ok: true,
            reference,
            message: msg("success"),
        },
        201,
    );
}
