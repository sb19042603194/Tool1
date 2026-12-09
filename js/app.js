document.addEventListener(
    "DOMContentLoaded",
    async () => {

        const dateElement =
            document.getElementById(
                "gameDate"
            );

        if (dateElement) {

            const today =
                new Date();

            dateElement.textContent =
                today.toLocaleDateString(
                    "de-DE",
                    {
                        weekday: "long",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric"
                    }
                );

        }

        if (
            "serviceWorker" in navigator
        ) {

            try {

                await navigator
                    .serviceWorker
                    .register(
                        "./service-worker.js"
                    );

            } catch (error) {

                console.error(
                    error
                );

            }

        }

        UI.initialize();

    }
);
