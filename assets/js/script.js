/* ==========================================================================
   Unique — Avtomobil İcarəsi
   İnteraktivlik: mobil menyu, scroll reveal, karusel, dialoq, formalar
   ========================================================================== */
(() => {
    "use strict";

    const doc = document;
    const html = doc.documentElement;
    html.classList.add("js");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    );
    const desktopQuery = window.matchMedia("(min-width: 900px)");

    /* ----------------------------------------------------------------------
       Mobil menyu — əlçatan aç/bağla, Escape, xaricinə klik, scroll kilidi
       ---------------------------------------------------------------------- */
    const menuButton = doc.getElementById("menu-button");
    const navLinks = doc.getElementById("navigation-links");

    if (menuButton && navLinks) {
        const setMenuState = (open) => {
            navLinks.classList.toggle("open", open);
            menuButton.setAttribute("aria-expanded", String(open));
            menuButton.setAttribute(
                "aria-label",
                open ? "Menyunu bağla" : "Menyunu aç",
            );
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
    const marquee = doc.getElementById("fleet-marquee");
    const fleetToggle = doc.getElementById("fleet-toggle");

    if (marquee) {
        const tracks = marquee.querySelectorAll(".fleet-track");

        if (!prefersReducedMotion.matches) {
            tracks.forEach((track) => {
                const cards = Array.from(track.children);
                cards.forEach((card) => {
                    const clone = card.cloneNode(true);
                    clone.setAttribute("aria-hidden", "true");
                    clone.classList.add("fleet-card--clone");
                    clone
                        .querySelectorAll("img")
                        .forEach((img) => img.setAttribute("alt", ""));
                    track.appendChild(clone);
                });
            });
        }

        if (fleetToggle) {
            const toggleLabel = fleetToggle.querySelector("span");
            fleetToggle.addEventListener("click", () => {
                const paused = marquee.classList.toggle("is-paused");
                fleetToggle.setAttribute("aria-pressed", String(paused));
                if (toggleLabel) {
                    toggleLabel.textContent = paused
                        ? "Karuseli işə sal"
                        : "Karuseli dayandır";
                }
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
    const appDialog = doc.getElementById("app-dialog");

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
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
                setFieldError(input, errorElement, "E-poçt ünvanını daxil edin.");
                input.focus();
                return;
            }
            if (!EMAIL_RE.test(email)) {
                setFieldError(
                    input,
                    errorElement,
                    "Düzgün e-poçt ünvanı daxil edin.",
                );
                input.focus();
                return;
            }

            setFieldError(input, errorElement, "");
            setStatus(statusElement, "Göndərilir…", "");
            if (submitButton) submitButton.disabled = true;
            form.setAttribute("aria-busy", "true");

            try {
                const { response, data } = await postJson("/api/subscribe", {
                    email,
                    source: form.dataset.source || "site",
                });

                if (response.ok && data && data.ok) {
                    form.reset();
                    setStatus(
                        statusElement,
                        data.message ||
                            "Abunəliyiniz qeydə alındı. Təşəkkürlər!",
                        "success",
                    );
                } else {
                    setStatus(
                        statusElement,
                        (data && data.message) ||
                            "Abunəlik alınmadı. Zəhmət olmasa yenidən cəhd edin.",
                        "error",
                    );
                }
            } catch {
                setStatus(
                    statusElement,
                    "Serverə qoşulmaq mümkün olmadı. Zəhmət olmasa sonra yenidən cəhd edin.",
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
    const bookingForm = doc.getElementById("booking-form");
    const bookingSuccess = doc.getElementById("booking-success");
    const bookingStatus = doc.getElementById("booking-status");
    const bookingRef = doc.getElementById("booking-ref");
    const bookingReset = doc.getElementById("booking-reset");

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
        const submitButton = bookingForm.querySelector('button[type="submit"]');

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
                    if (!value) return "Ad və soyadınızı daxil edin.";
                    if (value.length < 2)
                        return "Ad ən azı 2 hərf olmalıdır.";
                    return "";
                case "phone": {
                    if (!value) return "Telefon nömrənizi daxil edin.";
                    const digits = value.replace(/\D/g, "");
                    if (!/^[+()\d\s-]+$/.test(value) || digits.length < 7 || digits.length > 15) {
                        return "Düzgün telefon nömrəsi daxil edin.";
                    }
                    return "";
                }
                case "email":
                    if (!value) return "";
                    if (!EMAIL_RE.test(value))
                        return "Düzgün e-poçt ünvanı daxil edin.";
                    return "";
                case "car":
                    if (!value) return "Avtomobil seçin.";
                    return "";
                case "pickup":
                    if (!value) return "Götürmə tarixini seçin.";
                    if (value < todayISO)
                        return "Götürmə tarixi keçmişdə ola bilməz.";
                    return "";
                case "returnDate": {
                    if (!value) return "Qaytarma tarixini seçin.";
                    const pickupValue =
                        fields.pickup.input && fields.pickup.input.value;
                    if (pickupValue && value <= pickupValue)
                        return "Qaytarma tarixi götürmə tarixindən sonra olmalıdır.";
                    if (!pickupValue && value < todayISO)
                        return "Qaytarma tarixi keçmişdə ola bilməz.";
                    return "";
                }
                case "message":
                    if (value.length > 500)
                        return "Qeyd 500 simvoldan çox ola bilməz.";
                    return "";
                default:
                    return "";
            }
        };

        Object.entries(fields).forEach(([key, { input, error }]) => {
            if (!input) return;
            input.addEventListener("input", () => {
                setFieldError(input, error, "");
                setStatus(bookingStatus, "", "");
            });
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
                const value =
                    key === "message"
                        ? input.value.trim()
                        : input.value.trim();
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
                    "Zəhmət olmasa qeyd olunmuş xanaları düzəldin.",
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
                company: (doc.getElementById("booking-company") || {}).value || "",
            };

            setStatus(bookingStatus, "Sorğunuz göndərilir…", "");
            if (submitButton) submitButton.disabled = true;
            bookingForm.setAttribute("aria-busy", "true");

            try {
                const { response, data } = await postJson("/api/booking", payload);

                if (response.ok && data && data.ok) {
                    const reference =
                        data.reference || "UNQ-" + Date.now().toString(36).toUpperCase();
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
                    const message =
                        (data && data.message) ||
                        "Sorğu göndərilə bilmədi. Zəhmət olmasa yenidən cəhd edin.";
                    setStatus(bookingStatus, message, "error");
                }
            } catch {
                const summary = encodeURIComponent(
                    `Salam! Unique icarə sorğusu:\nAd: ${payload.name}\nTelefon: ${payload.phone}\nAvtomobil: ${payload.car}\nTarixlər: ${payload.pickup} — ${payload.returnDate}`,
                );
                if (bookingStatus) {
                    bookingStatus.textContent =
                        "Serverə qoşulmaq mümkün olmadı. Sorğunuzu birbaşa göndərə bilərsiniz: ";
                    bookingStatus.classList.remove("is-success");
                    bookingStatus.classList.add("is-error");
                    const link = doc.createElement("a");
                    link.href = `https://wa.me/?text=${summary}`;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.textContent = "WhatsApp ilə göndər";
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
                const firstField = fields.name.input || bookingForm.querySelector("input");
                if (firstField) firstField.focus();
            });
        }
    }
})();
