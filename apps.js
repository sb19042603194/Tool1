/* ==========================================================
   app.js
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        if (
            "serviceWorker" in navigator
        ) {

            try {

                await navigator
                    .serviceWorker
                    .register(
                        "./service-worker.js"
                    );

                console.log(
                    "Service Worker registriert."
                );

            } catch (error) {

                console.error(
                    "Service Worker Fehler:",
                    error
                );

            }

        }

        UI.initialize();

    }
);