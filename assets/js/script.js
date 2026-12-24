/* ==========================================================================
   Unique — Avtomobil İcarəsi
   İnteraktivlik: dil (AZ/EN/RU), işıqlı/tünd tema, mobil menyu, scroll reveal,
   karusel, dialoq, rezervasiya və abunəlik formaları
   ========================================================================== */
(() => {
    "use strict";

    const doc = document;
    const html = doc.documentElement;
    html.classList.add("js");

    const I18N = window.UNIQUE_I18N || {};
    const LOCALES = ["az", "en", "ru"];
    const STORAGE_LANG = "unique-lang";
    const STORAGE_THEME = "unique-theme";

    const getStored = (key) => {
        try {
            return window.localStorage.getItem(key);
        } catch {
            return null;
        }
    };

    const setStored = (key, value) => {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            /* Şəxsi rejim / bloklanmış yaddaş — sadəcə davam edirik */
        }
    };

    let currentLocale = "az";
    const savedLocale = getStored(STORAGE_LANG);
    if (LOCALES.includes(savedLocale)) {
        currentLocale = savedLocale;
    }
    try {
        const queryLocale = new URLSearchParams(window.location.search).get(
            "lang",
        );
        if (LOCALES.includes(queryLocale)) {
            currentLocale = queryLocale;
            setStored(STORAGE_LANG, queryLocale);
        }
    } catch {
        /* URL oxunmadıqda saxlanılan dil qüvvədə qalır */
    }

    const t = (key, fallback = "") => {
        const bundle = I18N[currentLocale] || {};
        const base = I18N.az || {};
        return bundle[key] ?? base[key] ?? (fallback || key);
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    );
    const desktopQuery = window.matchMedia("(min-width: 900px)");
    const darkSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

    /* ----------------------------------------------------------------------
       DOM elementləri
       ---------------------------------------------------------------------- */
    const menuButton = doc.getElementById("menu-button");
    const navLinks = doc.getElementById("navigation-links");
    const langSelect = doc.getElementById("language-select");
    const themeToggle = doc.getElementById("theme-toggle");
    const themeToggleLabel = doc.getElementById("theme-toggle-label");
    const themeMeta = doc.querySelector('meta[name="theme-color"]');
    const marquee = doc.getElementById("fleet-marquee");
    const fleetToggle = doc.getElementById("fleet-toggle");
    const appDialog = doc.getElementById("app-dialog");
    const bookingForm = doc.getElementById("booking-form");
    const bookingSuccess = doc.getElementById("booking-success");
    const bookingStatus = doc.getElementById("booking-status");
    const bookingRef = doc.getElementById("booking-ref");
    const bookingReset = doc.getElementById("booking-reset");
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    /* ----------------------------------------------------------------------
       İşıqlı / tünd tema
       ---------------------------------------------------------------------- */
    if (html.dataset.theme !== "dark" && html.dataset.theme !== "light") {
        html.dataset.theme = darkSchemeQuery.matches ? "dark" : "light";
    }

    const updateThemeUi = () => {
        const isDark = html.dataset.theme === "dark";
        if (themeToggle) {
            const label = isDark
                ? t("theme.shortLight")
                : t("theme.shortDark");
            const description = isDark
                ? t("theme.toLight")
                : t("theme.toDark");
            themeToggle.setAttribute("aria-label", label);
            themeToggle.setAttribute("title", description);
            themeToggle.setAttribute("aria-pressed", String(isDark));
        }
        if (themeToggleLabel) {
            themeToggleLabel.textContent = isDark
                ? t("theme.shortLight")
                : t("theme.shortDark");
        }
        if (themeMeta) {
            themeMeta.setAttribute("content", isDark ? "#0f0f13" : "#ffffff");
        }
    };

    const applyTheme = (theme, persist = true) => {
        const next = theme === "dark" ? "dark" : "light";
        html.dataset.theme = next;
        if (persist) setStored(STORAGE_THEME, next);
        updateThemeUi();
    };

    updateThemeUi();

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            applyTheme(html.dataset.theme === "dark" ? "light" : "dark");
        });
    }

    const handleSystemThemeChange = (event) => {
        const stored = getStored(STORAGE_THEME);
        if (stored !== "dark" && stored !== "light") {
            applyTheme(event.matches ? "dark" : "light", false);
        }
    };
    if (darkSchemeQuery.addEventListener) {
        darkSchemeQuery.addEventListener("change", handleSystemThemeChange);
    } else if (darkSchemeQuery.addListener) {
        darkSchemeQuery.addListener(handleSystemThemeChange);
    }

    /* ----------------------------------------------------------------------
       Dil dəyişmə (AZ / EN / RU)
       ---------------------------------------------------------------------- */
    const updateMenuButtonLabel = () => {
        if (!menuButton || !navLinks) return;
        const open = navLinks.classList.contains("open");
        menuButton.setAttribute(
            "aria-label",
            t(open ? "nav.menuClose" : "nav.menuOpen"),
        );
    };

    const updateFleetLabel = () => {
        if (!fleetToggle) return;
        const paused = Boolean(
            marquee && marquee.classList.contains("is-paused"),
        );
        const label = t(paused ? "fleet.play" : "fleet.pause");
        const labelElement = fleetToggle.querySelector("span");
        if (labelElement) labelElement.textContent = label;
    };

    const setMetaContent = (selector, value) => {
        const element = doc.querySelector(selector);
        if (element) element.setAttribute("content", value);
    };

    const applyLocale = (locale, persist = true) => {
        const nextLocale = LOCALES.includes(locale) ? locale : "az";
        currentLocale = nextLocale;
        html.lang = nextLocale;
        if (persist) setStored(STORAGE_LANG, nextLocale);

        doc.title = t("meta.title");
        setMetaContent('meta[name="description"]', t("meta.description"));
        setMetaContent('meta[property="og:title"]', t("meta.ogTitle"));
        setMetaContent(
            'meta[property="og:description"]',
            t("meta.ogDescription"),
        );
        setMetaContent('meta[property="og:locale"]', t("meta.locale"));
        setMetaContent(
            'meta[property="og:image:alt"]',
            t("meta.imageAlt"),
        );
        setMetaContent('meta[name="twitter:title"]', t("meta.ogTitle"));
        setMetaContent(
            'meta[name="twitter:description"]',
            t("meta.ogDescription"),
        );
        setMetaContent(
            'meta[name="twitter:image:alt"]',
            t("meta.imageAlt"),
        );

        doc.querySelectorAll("[data-i18n]").forEach((element) => {
            const key = element.dataset.i18n;
            if (key) element.textContent = t(key);
        });

        doc.querySelectorAll("option[data-tag-key]").forEach((option) => {
            const car = option.dataset.car || option.value;
            const tag = t(option.dataset.tagKey);
            option.textContent = `${car} — ${tag}`;
        });

        doc.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
            element.setAttribute(
                "placeholder",
                t(element.dataset.i18nPlaceholder),
            );
        });

        doc.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
            element.setAttribute(
                "aria-label",
                t(element.dataset.i18nAriaLabel),
            );
        });

        doc.querySelectorAll("[data-i18n-alt]").forEach((element) => {
            if (element.closest('[aria-hidden="true"]')) return;
            element.setAttribute("alt", t(element.dataset.i18nAlt));
        });

        if (langSelect) langSelect.value = nextLocale;
        updateMenuButtonLabel();
        updateFleetLabel();
        updateThemeUi();

        /* Köhnə dildə qalmış müvəqqəti xəta/status mesajlarını təmizləyirik */
        doc.querySelectorAll(".field-error").forEach((element) => {
            element.textContent = "";
        });
        doc.querySelectorAll(".form-status").forEach((element) => {
            element.textContent = "";
            element.classList.remove("is-success", "is-error");
        });
        doc.querySelectorAll("[aria-invalid]").forEach((element) => {
            element.removeAttribute("aria-invalid");
        });
    };

    if (langSelect) {
        langSelect.addEventListener("change", () => {
            applyLocale(langSelect.value);
        });
    }

    /* İlkin tərcüməni klonlama və digər manipulyasiyalardan əvvəl tətbiq edirik */
    applyLocale(currentLocale, false);

    /* ----------------------------------------------------------------------
       Mobil menyu — əlçatan aç/bağla, Escape, xaricinə klik, scroll kilidi
       ---------------------------------------------------------------------- */
    if (menuButton && navLinks) {
        const setMenuState = (open) => {
            navLinks.classList.toggle("open", open);
            menuButton.setAttribute("aria-expanded", String(open));
            updateMenuButtonLabel();
            doc.body.classList.toggle("menu-open", open);
        };

        menuButton.addEventListener("click", () => {
            setMenuState(!navLinks.classList.contains("open"));
        });

        navLinks.addEventListener("click", (event) => {
            const target = event.target;
            if (!(target instanceof Element)) return;
            if (target.closest("a, button")) {
                setMenuState(false);
            }
        });

        doc.addEventListener("keydown", (event) => {
            if (
                event.key === "Escape" &&
                navLinks.classList.contains("open")
            ) {
                setMenuState(false);
                menuButton.focus();
            }
        });

        doc.addEventListener("click", (event) => {
            if (
                !navLinks.classList.contains("open") ||
                !(event.target instanceof Node)
            ) {
                return;
            }
            if (!event.target.closest || !event.target.closest(".navigation")) {
                setMenuState(false);
            }
        });

        const handleDesktopChange = (event) => {
            if (event.matches) setMenuState(false);
        };

        if (desktopQuery.addEventListener) {
            desktopQuery.addEventListener("change", handleDesktopChange);
        } else if (desktopQuery.addListener) {
            desktopQuery.addListener(handleDesktopChange);
        }
    }

    /* ----------------------------------------------------------------------
       Scroll reveal — IntersectionObserver (ScrollReveal CDN-i əvəz edir)
       ---------------------------------------------------------------------- */
    const revealTargets = doc.querySelectorAll(
        [
            ".hero-content",
            ".hero-visual",
            ".about-image",
            ".about-content",
            ".about-content .steps li",
            ".fleet-intro",
            ".section-heading",
            ".feature-card",
            ".contact-intro",
            ".booking-card",
        ].join(","),
    );

    if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
        );

        revealTargets.forEach((element) => {
            element.classList.add("reveal");
            revealObserver.observe(element);
        });
    }

    /* ----------------------------------------------------------------------
       Avtomobil karuseli — sonsuz döngü üçün şəkilləri kopyala, pause düyməsi
       ---------------------------------------------------------------------- */
    if (marquee) {
        const tracks = marquee.querySelectorAll(".fleet-track");

        if (!prefersReducedMotion.matches) {
            tracks.forEach((track) => {
                const cards = Array.from(track.children);
                cards.forEach((card) => {
                    const clone = card.cloneNode(true);
                    clone.setAttribute("aria-hidden", "true");
                    clone.classList.add("fleet-card--clone");
                    clone.querySelectorAll("img").forEach((img) => {
                        img.setAttribute("alt", "");
                        img.removeAttribute("data-i18n-alt");
                    });
                    track.appendChild(clone);
                });
            });
        }

        if (fleetToggle) {
            fleetToggle.addEventListener("click", () => {
                const paused = marquee.classList.toggle("is-paused");
                fleetToggle.setAttribute("aria-pressed", String(paused));
                updateFleetLabel();
            });
        }
    }

    /* ----------------------------------------------------------------------
       Naviqasiyada aktiv bölmə (aria-current)
       ---------------------------------------------------------------------- */
    const sectionIds = ["about", "cars", "features", "contact"];
    const sections = sectionIds
        .map((id) => doc.getElementById(id))
        .filter(Boolean);
    const navAnchors = Array.from(
        doc.querySelectorAll('.navigation-links a[href^="#"]'),
    );

    if (sections.length && navAnchors.length) {
        let ticking = false;
        const updateActiveNav = () => {
            const offset = 180;
            let currentId = "";
            sections.forEach((section) => {
                if (section.getBoundingClientRect().top <= offset) {
                    currentId = section.id;
                }
            });

            navAnchors.forEach((anchor) => {
                if (anchor.getAttribute("href") === `#${currentId}`) {
                    anchor.setAttribute("aria-current", "location");
                } else {
                    anchor.removeAttribute("aria-current");
                }
            });
            ticking = false;
        };

        const requestNavUpdate = () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(updateActiveNav);
            }
        };

        window.addEventListener("scroll", requestNavUpdate, { passive: true });
        window.addEventListener("resize", requestNavUpdate);
        updateActiveNav();
    }

    /* ----------------------------------------------------------------------
       Tətbiq dialoqu (native <dialog>)
       ---------------------------------------------------------------------- */
    if (appDialog && typeof appDialog.showModal === "function") {
        const openAppDialog = () => {
            if (appDialog.open) return;
            appDialog.showModal();
        };

        doc.querySelectorAll("[data-open-app]").forEach((trigger) => {
            trigger.addEventListener("click", openAppDialog);
        });

        appDialog.querySelectorAll("[data-close-dialog]").forEach((button) => {
            button.addEventListener("click", () => appDialog.close());
        });

        appDialog.addEventListener("click", (event) => {
            if (event.target === appDialog) {
                appDialog.close();
            }
        });
    }

    /* ----------------------------------------------------------------------
       Köməkçi funksiyalar
       ---------------------------------------------------------------------- */
    const setStatus = (element, message, type) => {
        if (!element) return;
        element.textContent = message;
        element.classList.remove("is-success", "is-error");
        if (type) element.classList.add(`is-${type}`);
    };

    const setFieldError = (field, errorElement, message) => {
        if (errorElement) errorElement.textContent = message || "";
        if (field) {
            if (message) {
                field.setAttribute("aria-invalid", "true");
            } else {
                field.removeAttribute("aria-invalid");
            }
        }
    };

    const postJson = async (url, payload) => {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        let data = null;
        try {
            data = await response.json();
        } catch {
            data = null;
        }
        return { response, data };
    };

    /* ----------------------------------------------------------------------
       Abunə formaları (footer + tətbiq dialoqu)
       ---------------------------------------------------------------------- */
    doc.querySelectorAll("[data-subscribe-form]").forEach((form) => {
        const input = form.querySelector('input[type="email"]');
        const errorElement = form.querySelector(".field-error");
        const statusElement = form.querySelector(".form-status");
        const submitButton = form.querySelector('button[type="submit"]');
        if (!input) return;

        input.addEventListener("input", () => {
            setFieldError(input, errorElement, "");
            setStatus(statusElement, "", "");
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const email = input.value.trim();

            if (!email) {
                setFieldError(
                    input,
                    errorElement,
                    t("err.emailRequired"),
                );
                input.focus();
                return;
            }
            if (!EMAIL_RE.test(email)) {
                setFieldError(
                    input,
                    errorElement,
                    t("err.emailInvalid"),
                );
                input.focus();
                return;
            }

            setFieldError(input, errorElement, "");
            setStatus(statusElement, t("subscribe.sending"), "");
            if (submitButton) submitButton.disabled = true;
            form.setAttribute("aria-busy", "true");

            try {
                const { response, data } = await postJson("/api/subscribe", {
                    email,
                    source: form.dataset.source || "site",
                    locale: currentLocale,
                });

                if (response.ok && data && data.ok) {
                    form.reset();
                    setStatus(
                        statusElement,
                        data.message || t("subscribe.successFallback"),
                        "success",
                    );
                } else {
                    setStatus(
                        statusElement,
                        (data && data.message) ||
                            t("subscribe.errorFallback"),
                        "error",
                    );
                }
            } catch {
                setStatus(
                    statusElement,
                    t("subscribe.offline"),
                    "error",
                );
            } finally {
                if (submitButton) submitButton.disabled = false;
                form.removeAttribute("aria-busy");
            }
        });
    });

    /* ----------------------------------------------------------------------
       Rezervasiya formu
       ---------------------------------------------------------------------- */
    const toLocalISODate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    if (bookingForm && bookingSuccess) {
        const fields = {
            name: {
                input: doc.getElementById("booking-name"),
                error: doc.getElementById("booking-name-error"),
            },
            phone: {
                input: doc.getElementById("booking-phone"),
                error: doc.getElementById("booking-phone-error"),
            },
            email: {
                input: doc.getElementById("booking-email"),
                error: doc.getElementById("booking-email-error"),
            },
            car: {
                input: doc.getElementById("booking-car"),
                error: doc.getElementById("booking-car-error"),
            },
            pickup: {
                input: doc.getElementById("booking-pickup"),
                error: doc.getElementById("booking-pickup-error"),
            },
            returnDate: {
                input: doc.getElementById("booking-return"),
                error: doc.getElementById("booking-return-error"),
            },
            message: {
                input: doc.getElementById("booking-message"),
                error: doc.getElementById("booking-message-error"),
            },
        };
        const submitButton = bookingForm.querySelector(
            'button[type="submit"]',
        );

        const today = new Date();
        const todayISO = toLocalISODate(today);
        if (fields.pickup.input) {
            fields.pickup.input.min = todayISO;
            fields.pickup.input.addEventListener("change", () => {
                const pickupValue = fields.pickup.input.value;
                if (fields.returnDate.input) {
                    if (pickupValue) {
                        const nextDay = new Date(`${pickupValue}T00:00:00`);
                        nextDay.setDate(nextDay.getDate() + 1);
                        fields.returnDate.input.min =
                            toLocalISODate(nextDay);
                    } else {
                        fields.returnDate.input.min = todayISO;
                    }
                }
                clearError("pickup");
            });
        }
        if (fields.returnDate.input) {
            fields.returnDate.input.min = todayISO;
        }

        const clearError = (key) => {
            const { input, error } = fields[key] || {};
            setFieldError(input, error, "");
        };

        const validateField = (key, value) => {
            switch (key) {
                case "name":
                    if (!value) return t("err.nameRequired");
                    if (value.length < 2) return t("err.nameShort");
                    return "";
                case "phone": {
                    if (!value) return t("err.phoneRequired");
                    const digits = value.replace(/\D/g, "");
                    if (
                        !/^[+()\d\s-]+$/.test(value) ||
                        digits.length < 7 ||
                        digits.length > 15
                    ) {
                        return t("err.phoneInvalid");
                    }
                    return "";
                }
                case "email":
                    if (!value) return "";
                    if (!EMAIL_RE.test(value)) return t("err.emailInvalid");
                    return "";
                case "car":
                    if (!value) return t("err.carRequired");
                    return "";
                case "pickup":
                    if (!value) return t("err.pickupRequired");
                    if (value < todayISO) return t("err.pickupPast");
                    return "";
                case "returnDate": {
                    if (!value) return t("err.returnRequired");
                    const pickupValue =
                        fields.pickup.input && fields.pickup.input.value;
                    if (pickupValue && value <= pickupValue)
                        return t("err.returnAfter");
                    if (!pickupValue && value < todayISO)
                        return t("err.returnPast");
                    return "";
                }
                case "message":
                    if (value.length > 500) return t("err.messageLong");
                    return "";
                default:
                    return "";
            }
        };

        Object.entries(fields).forEach(([key, { input, error }]) => {
            if (!input) return;
            const clear = () => {
                setFieldError(input, error, "");
                setStatus(bookingStatus, "", "");
            };
            input.addEventListener("input", clear);
            input.addEventListener("change", clear);
            input.addEventListener("blur", () => {
                if (!input.value && !input.required) return;
                const message = validateField(key, input.value.trim());
                if (message) setFieldError(input, error, message);
            });
        });

        bookingForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const values = {};
            let firstInvalid = null;

            Object.entries(fields).forEach(([key, { input, error }]) => {
                if (!input) return;
                const value = input.value.trim();
                values[key] = value;
                const message = validateField(key, value);
                setFieldError(input, error, message);
                if (message && !firstInvalid) {
                    firstInvalid = input;
                }
            });

            if (firstInvalid) {
                setStatus(
                    bookingStatus,
                    t("booking.statusInvalid"),
                    "error",
                );
                firstInvalid.focus();
                return;
            }

            const payload = {
                name: values.name,
                phone: values.phone,
                email: values.email,
                car: values.car,
                pickup: values.pickup,
                returnDate: values.returnDate,
                message: values.message,
                company:
                    (doc.getElementById("booking-company") || {}).value || "",
                locale: currentLocale,
            };

            setStatus(bookingStatus, t("booking.statusSending"), "");
            if (submitButton) submitButton.disabled = true;
            bookingForm.setAttribute("aria-busy", "true");

            try {
                const { response, data } = await postJson(
                    "/api/booking",
                    payload,
                );

                if (response.ok && data && data.ok) {
                    const reference =
                        data.reference ||
                        "UNQ-" + Date.now().toString(36).toUpperCase();
                    if (bookingRef) bookingRef.textContent = reference;
                    bookingForm.hidden = true;
                    bookingSuccess.hidden = false;
                    setStatus(bookingStatus, "", "");
                    bookingSuccess.focus();
                    bookingForm.reset();
                    Object.values(fields).forEach(({ input, error }) => {
                        setFieldError(input, error, "");
                    });
                } else {
                    setStatus(
                        bookingStatus,
                        (data && data.message) ||
                            t("booking.statusFailed"),
                        "error",
                    );
                }
            } catch {
                const summary = encodeURIComponent(
                    [
                        t("booking.waIntro"),
                        `${t("booking.nameShort")}: ${payload.name}`,
                        `${t("booking.phoneShort")}: ${payload.phone}`,
                        `${t("booking.carShort")}: ${payload.car}`,
                        `${t("booking.datesShort")}: ${payload.pickup} — ${payload.returnDate}`,
                    ].join("\n"),
                );
                if (bookingStatus) {
                    bookingStatus.textContent = t("booking.statusOffline");
                    bookingStatus.classList.remove("is-success");
                    bookingStatus.classList.add("is-error");
                    const link = doc.createElement("a");
                    link.href = `https://wa.me/?text=${summary}`;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = t("booking.whatsapp");
                    bookingStatus.appendChild(link);
                }
            } finally {
                if (submitButton) submitButton.disabled = false;
                bookingForm.removeAttribute("aria-busy");
            }
        });

        if (bookingReset) {
            bookingReset.addEventListener("click", () => {
                bookingSuccess.hidden = true;
                bookingForm.hidden = false;
                const firstField =
                    fields.name.input || bookingForm.querySelector("input");
                if (firstField) firstField.focus();
            });
        }
    }
})();
