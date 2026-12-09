/* ==========================================================
   game.js
   Yachtclub Doppelkopfabend
========================================================== */

const Game = {

    players: [],
    rounds: [],
    roundNumber: 1,
    finished: false,

    initialize(players) {

        if (!Array.isArray(players)) {
            throw new Error(
                "Ungültige Spielerliste."
            );
        }

        if (
            players.length < 4 ||
            players.length > 5
        ) {
            throw new Error(
                "Es sind 4 oder 5 Spieler erforderlich."
            );
        }

        if (
            players.some(
                player =>
                    !player ||
                    !player.trim()
            )
        ) {
            throw new Error(
                "Leere Spielernamen sind nicht erlaubt."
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

        this.players = [...players];
        this.rounds = [];
        this.roundNumber = 1;
        this.finished = false;
    },

    buildTable() {

        const head =
            document.getElementById(
                "tableHead"
            );

        const body =
            document.getElementById(
                "tableBody"
            );

        const foot =
            document.getElementById(
                "tableFoot"
            );

        head.innerHTML = "";
        body.innerHTML = "";
        foot.innerHTML = "";

        const row =
            document.createElement(
                "tr"
            );

        const roundColumn =
            document.createElement(
                "th"
            );

        roundColumn.textContent =
            "Runde";

        row.appendChild(
            roundColumn
        );

        this.players.forEach(
            player => {

                const th =
                    document.createElement(
                        "th"
                    );

                th.dataset.player =
                    player;

                th.textContent =
                    player;

                row.appendChild(th);

            }
        );

        head.appendChild(row);

        this.renderDealerHeader();

        this.createFooter();

    },

    createFooter() {

        const foot =
            document.getElementById(
                "tableFoot"
            );

        const row =
            document.createElement(
                "tr"
            );

        const label =
            document.createElement(
                "td"
            );

        label.textContent = "Σ";

        row.appendChild(label);

        this.players.forEach(
            player => {

                const td =
                    document.createElement(
                        "td"
                    );

                td.id =
                    `sum-${player}`;

                td.textContent =
                    this.formatCurrency(
                        0
                    );

                row.appendChild(td);

            }
        );

        foot.appendChild(row);

    },

    renderDealerHeader() {

        const dealer =
            DealerManager
                .getCurrentDealer();

        document
            .querySelectorAll(
                "#tableHead th"
            )
            .forEach(th => {

                th.classList.remove(
                    "dealer-active"
                );

                if (
                    th.dataset.player ===
                    dealer
                ) {

                    th.classList.add(
                        "dealer-active"
                    );

                }

            });

    },

    getCurrentInputRow() {

        return document.querySelector(
            "#tableBody tr:last-child"
        );

    },

    addRound() {

        const existing =
            document.querySelector(
                `#tableBody tr[data-round="${this.roundNumber}"]`
            );

        if (existing) {

            return;

        }

        const body =
            document.getElementById(
                "tableBody"
            );

        const row =
            document.createElement(
                "tr"
            );

        row.dataset.round =
            this.roundNumber;

        const roundColumn =
            document.createElement(
                "td"
            );

        roundColumn.className =
            "round-column";

        roundColumn.textContent =
            this.roundNumber;

        row.appendChild(
            roundColumn
        );

        const pausedPlayer =
            DealerManager
                .getPausedPlayer();

        this.players.forEach(
            player => {

                const td =
                    document.createElement(
                        "td"
                    );

                if (
                    pausedPlayer === player
                ) {

                    td.className =
                        "player-paused";

                    td.textContent =
                        "—";

                } else {

                    const input =
                        document.createElement(
                            "input"
                        );

                    input.type =
                        "number";

                    input.min =
                        "0";

                    input.step =
                        "0.01";

                    input.className =
                        "score-input";

                    input.dataset.player =
                        player;

                    input.addEventListener(
                        "input",
                        () => {

                            this.updateTotals();

                            this.validateCurrentRound();

                        }
                    );

                    td.appendChild(
                        input
                    );

                }

                row.appendChild(td);

            }
        );

        body.appendChild(row);

        this.validateCurrentRound();

    },

    isCurrentRoundComplete() {

        const row =
            this.getCurrentInputRow();

        if (!row) {

            return false;

        }

        const inputs =
            row.querySelectorAll(
                ".score-input"
            );

        return [...inputs]
            .every(
                input =>
                    input.value !== ""
            );

    },

    validateCurrentRound() {

        const complete =
            this.isCurrentRoundComplete();

        const nextButton =
            document.getElementById(
                "nextRoundBtn"
            );

        const finishButton =
            document.getElementById(
                "finishGameBtn"
            );

        if (nextButton) {

            nextButton.disabled =
                !complete;

        }

        if (finishButton) {

            finishButton.disabled =
                !complete;

        }

    },

    saveCurrentRound() {

        const lastRound =
            this.rounds[
                this.rounds.length - 1
            ];

        if (
            lastRound &&
            lastRound.round ===
            this.roundNumber
        ) {

            return false;

        }

        const row =
            this.getCurrentInputRow();

        if (!row) {

            return false;

        }

        const values = {};

        row
            .querySelectorAll(
                ".score-input"
            )
            .forEach(input => {

                values[
                    input.dataset.player
                ] =
                    parseFloat(
                        input.value
                    ) || 0;

            });

        this.rounds.push({

            round:
                this.roundNumber,

            dealer:
                DealerManager
                    .getCurrentDealer(),

            values

        });

        row.dataset.saved =
            "true";

        return true;

    },

    startNextRound() {

        if (
            !this.isCurrentRoundComplete()
        ) {

            return;

        }

        const saved =
            this.saveCurrentRound();

        if (!saved) {

            return;

        }

        DealerManager
            .advanceDealer();

        this.roundNumber++;

        this.renderDealerHeader();

        this.updateTotals();

        this.addRound();

    },

    updateTotals() {

        const totals =
            this.getTotals();

        this.players.forEach(
            player => {

                const cell =
                    document.getElementById(
                        `sum-${player}`
                    );

                if (cell) {

                    cell.textContent =
                        this.formatCurrency(
                            totals[player]
                        );

                }

            }
        );

    },

    getTotals() {

        const totals = {};

        this.players.forEach(
            player => {

                totals[player] = 0;

            }
        );

        this.rounds.forEach(
            round => {

                Object.entries(
                    round.values
                )
                .forEach(
                    (
                        [player, value]
                    ) => {

                        totals[player] +=
                            Number(value) || 0;

                    }
                );

            }
        );

        const currentRow =
            this.getCurrentInputRow();

        if (
            currentRow &&
            currentRow.dataset.saved !==
            "true"
        ) {

            currentRow
                .querySelectorAll(
                    ".score-input"
                )
                .forEach(input => {

                    totals[
                        input.dataset.player
                    ] +=
                        parseFloat(
                            input.value
                        ) || 0;

                });

        }

        return totals;

    },

    getRanking() {

        return Object
            .entries(
                this.getTotals()
            )
            .sort(
                (
                    a,
                    b
                ) => a[1] - b[1]
            )
            .map(
                (
                    [player, total],
                    index
                ) => ({

                    rank:
                        index + 1,

                    player,

                    total

                })
            );

    },

    finishGame() {

        if (
            !this.isCurrentRoundComplete()
        ) {

            throw new Error(
                "Die aktuelle Runde ist nicht vollständig."
            );

        }

        this.saveCurrentRound();

        this.finished = true;

        return {

            date:
                new Date()
                    .toISOString(),

            rounds:
                [...this.rounds],

            totals:
                this.getTotals(),

            ranking:
                this.getRanking()

        };

    },

    formatCurrency(value) {

        return Number(value)
            .toLocaleString(
                "de-DE",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            ) + " €";

    }

};