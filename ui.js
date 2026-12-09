/* ==========================================================
   ui.js
========================================================== */

const UI = (() => {

    const screens = {

        setup:
            document.getElementById(
                "setupScreen"
            ),

        game:
            document.getElementById(
                "gameScreen"
            ),

        results:
            document.getElementById(
                "resultsScreen"
            )

    };

    /* ======================================================
       Initialisierung
    ====================================================== */

    function initialize() {

        bindEvents();

        switchScreen(
            "setup"
        );

    }

    /* ======================================================
       Event Binding
    ====================================================== */

    function bindEvents() {

        document
            .getElementById(
                "startGameBtn"
            )
            ?.addEventListener(
                "click",
                startGame
            );

        document
            .getElementById(
                "confirmDealerBtn"
            )
            ?.addEventListener(
                "click",
                confirmDealer
            );

        document
            .getElementById(
                "confirmSeatOrderBtn"
            )
            ?.addEventListener(
                "click",
                confirmSeatOrder
            );

        document
            .getElementById(
                "nextRoundBtn"
            )
            ?.addEventListener(
                "click",
                nextRound
            );

        document
            .getElementById(
                "finishGameBtn"
            )
            ?.addEventListener(
                "click",
                finishGame
            );

        document
            .getElementById(
                "cancelGameBtn"
            )
            ?.addEventListener(
                "click",
                cancelGame
            );

        document
            .getElementById(
                "newGameBtn"
            )
            ?.addEventListener(
                "click",
                () => location.reload()
            );

    }

    /* ======================================================
       Spieler erfassen
    ====================================================== */

    function collectPlayers() {

        const ids = [

            "player1",
            "player2",
            "player3",
            "player4",
            "player5"

        ];

        return ids
            .map(id => {

                const field =
                    document.getElementById(
                        id
                    );

                return field
                    ? field.value.trim()
                    : "";

            })
            .filter(
                value =>
                    value.length > 0
            );

    }

    function validatePlayers(players) {

        if (
            players.length < 4
        ) {

            throw new Error(
                "Mindestens 4 Spieler erforderlich."
            );

        }

        if (
            players.length > 5
        ) {

            throw new Error(
                "Maximal 5 Spieler erlaubt."
            );

        }

        const unique =
            new Set(players);

        if (
            unique.size !==
            players.length
        ) {

            throw new Error(
                "Spielernamen müssen eindeutig sein."
            );

        }

    }

    /* ======================================================
       Spiel starten
    ====================================================== */

    function startGame() {

        try {

            const players =
                collectPlayers();

            validatePlayers(
                players
            );

            DealerManager.reset();

            DealerManager.setPlayers(
                players
            );

            DealerManager.setSeatingOrder(
                [...players]
            );

            DealerManager
                .renderDealerSelection();

            const dialog =
                document.getElementById(
                    "dealerDialog"
                );

            dialog.showModal();

        } catch (error) {

            alert(
                error.message
            );

        }

    }

    /* ======================================================
       Geber bestätigen
    ====================================================== */

    function confirmDealer() {

        try {

            const dealer =
                DealerManager
                    .getSelectedDealer();

            if (!dealer) {

                throw new Error(
                    "Bitte einen Geber auswählen."
                );

            }

            DealerManager
                .setStartingDealer(
                    dealer
                );

            document
                .getElementById(
                    "dealerDialog"
                )
                .close();

            DealerManager
                .renderSeatOrder();

            document
                .getElementById(
                    "seatDialog"
                )
                .showModal();

        } catch (error) {

            alert(
                error.message
            );

        }

    }

    /* ======================================================
       Sitzordnung bestätigen
    ====================================================== */

    function confirmSeatOrder() {

        try {

            document
                .getElementById(
                    "seatDialog"
                )
                .close();

            Game.initialize(
                DealerManager
                    .getPlayers()
            );

            Game.buildTable();

            Game.addRound();

            switchScreen(
                "game"
            );

        } catch (error) {

            alert(
                error.message
            );

        }

    }

    /* ======================================================
       Nächste Partie
    ====================================================== */

    function nextRound() {

        try {

            Game.startNextRound();

        } catch (error) {

            alert(
                error.message
            );

        }

    }

    /* ======================================================
       Spiel beenden
    ====================================================== */

    function finishGame() {

        try {

            const result =
                Game.finishGame();

            renderResults(
                result
            );

            switchScreen(
                "results"
            );

        } catch (error) {

            alert(
                error.message
            );

        }

    }

    /* ======================================================
       Spiel abbrechen
    ====================================================== */

    function cancelGame() {

        const confirmed =
            window.confirm(
                "Spiel wirklich abbrechen?\n\nAlle Daten gehen verloren."
            );

        if (!confirmed) {

            return;

        }

        location.reload();

    }

    /* ======================================================
       Ergebnisse
    ====================================================== */

    function renderResults(result) {

        renderWinner(
            result
        );

        renderRanking(
            result
        );

        renderStatistics(
            result
        );

    }

    function renderWinner(result) {

        const container =
            document.getElementById(
                "winnerBox"
            );

        if (!container) {

            return;

        }

        const winner =
            result.ranking[0];

        container.innerHTML = `

            <div class="winner-card">

                <h2>
                    🏆 ${winner.player}
                </h2>

                <p>
                    Gewinner des
                    Yachtclub Doppelkopfabends
                </p>

                <h3>
                    ${formatCurrency(
                        winner.total
                    )}
                </h3>

            </div>

        `;

    }

    function renderRanking(result) {

        const container =
            document.getElementById(
                "rankingTableContainer"
            );

        if (!container) {

            return;

        }

        let html = `

            <table class="result-table">

                <thead>

                    <tr>

                        <th>Platz</th>
                        <th>Spieler</th>
                        <th>Gesamtbetrag</th>

                    </tr>

                </thead>

                <tbody>

        `;

        result.ranking.forEach(
            row => {

                html += `

                    <tr>

                        <td>
                            ${row.rank}
                        </td>

                        <td>
                            ${row.player}
                        </td>

                        <td>
                            ${formatCurrency(
                                row.total
                            )}
                        </td>

                    </tr>

                `;

            }
        );

        html += `
                </tbody>
            </table>
        `;

        container.innerHTML =
            html;

    }

    function renderStatistics(result) {

        const container =
            document.getElementById(
                "statisticsContainer"
            );

        if (!container) {

            return;

        }

        container.innerHTML = `

            <div class="statistics-card">

                <p>

                    Gespielte Partien:

                    <strong>

                        ${result.rounds.length}

                    </strong>

                </p>

                <p>

                    Teilnehmer:

                    <strong>

                        ${Game.players.length}

                    </strong>

                </p>

            </div>

        `;

    }

    /* ======================================================
       Screen Verwaltung
    ====================================================== */

    function switchScreen(screen) {

        Object.values(
            screens
        ).forEach(
            element => {

                if (!element) {

                    return;

                }

                element.classList.remove(
                    "active"
                );

            }
        );

        screens[screen]
            ?.classList
            .add(
                "active"
            );

    }

    /* ======================================================
       Hilfsfunktionen
    ====================================================== */

    function formatCurrency(value) {

        return Number(value)
            .toLocaleString(
                "de-DE",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            ) + " €";

    }

    /* ======================================================
       Public API
    ====================================================== */

    return {

        initialize,
        switchScreen,
        renderResults

    };

})();