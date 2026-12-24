/* İlk boyamadan əvvəl rəng temasını təyin edir (FOUC / tema parıltısı olmasın). */
(() => {
    "use strict";
    const root = document.documentElement;
    let theme = "light";

    try {
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get("theme");
        const stored = window.localStorage.getItem("unique-theme");
        if (fromQuery === "dark" || fromQuery === "light") {
            theme = fromQuery;
            window.localStorage.setItem("unique-theme", theme);
        } else if (stored === "dark" || stored === "light") {
            theme = stored;
        } else if (
            window.matchMedia &&
            window.matchMedia("(prefers-color-scheme: dark)").matches
        ) {
            theme = "dark";
        }
    } catch {
        theme = "light";
    }

    root.dataset.theme = theme;
})();
