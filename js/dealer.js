/* ==========================================================
   dealer.js
   Geberverwaltung für Yachtclub Doppelkopfabend
========================================================== */

const DealerManager = (() => {

    let players = [];
    let seatingOrder = [];

    let startingDealer = null;
    let currentDealer = null;

    /* ======================================================
       Spieler
    ====================================================== */

    function setPlayers(playerList) {

        if (!Array.isArray(playerList)) {
            throw new Error(
                "playerList muss ein Array sein."
            );
        }

        if (
            playerList.length < 4 ||
            playerList.length > 5
        ) {
            throw new Error(
                "Es müssen 4 oder 5 Spieler vorhanden sein."
            );
        }

        players = [...playerList];

    }

    function getPlayers() {

        return [...players];

    }

    /* ======================================================
       Sitzordnung
    ====================================================== */

    function setSeatingOrder(order) {

        if (!Array.isArray(order)) {
            throw new Error(
                "Ungültige Sitzordnung."
            );
        }

        if (
            order.length !== players.length
        ) {
            throw new Error(
                "Die Sitzordnung enthält nicht alle Spieler."
            );
        }

        const valid =
            order.every(
                player =>
                    players.includes(player)
            );

        if (!valid) {
            throw new Error(
                "Sitzordnung enthält unbekannte Spieler."
            );
        }

        seatingOrder = [...order];

    }

    function getSeatingOrder() {

        return [...seatingOrder];

    }

    /* ======================================================
       Geber
    ====================================================== */

    function setStartingDealer(player) {

        if (
            !players.includes(player)
        ) {

            throw new Error(
                "Ungültiger Startgeber."
            );

        }

        startingDealer = player;
        currentDealer = player;

    }

    function getStartingDealer() {

        return startingDealer;

    }

    function setCurrentDealer(player) {

        if (
            !players.includes(player)
        ) {

            throw new Error(
                "Ungültiger Geber."
            );

        }

        currentDealer = player;

    }

    function getCurrentDealer() {

        return currentDealer;

    }

    /* ======================================================
       Rotation
    ====================================================== */

    function getCurrentDealerIndex() {

        return seatingOrder.indexOf(
            currentDealer
        );

    }

    function getNextDealer() {

        const currentIndex =
            getCurrentDealerIndex();

        if (currentIndex === -1) {

            throw new Error(
                "Aktueller Geber befindet sich nicht in der Sitzordnung."
            );

        }

        const nextIndex =
            (
                currentIndex + 1
            ) %
            seatingOrder.length;

        return seatingOrder[
            nextIndex
        ];

    }

    function advanceDealer() {

        currentDealer =
            getNextDealer();

        return currentDealer;

    }

    /* ======================================================
       Spielteilnehmer
    ====================================================== */

    function getPausedPlayer() {

        if (
            players.length !== 5
        ) {

            return null;

        }

        return currentDealer;

    }

    function getActivePlayers() {

        if (
            players.length === 4
        ) {

            return [...players];

        }

        return players.filter(
            player =>
                player !== currentDealer
        );

    }

    function isActivePlayer(player) {

        return getActivePlayers()
            .includes(player);

    }

    /* ======================================================
       Dealer Dialog
    ====================================================== */

    function renderDealerSelection() {

        const container =
            document.getElementById(
                "dealerSelection"
            );

        if (!container) {

            return;

        }

        container.innerHTML = "";

        players.forEach(
            player => {

                const wrapper =
                    document.createElement(
                        "label"
                    );

                wrapper.className =
                    "dealer-option";

                const radio =
                    document.createElement(
                        "input"
                    );

                radio.type = "radio";
                radio.name = "dealer";
                radio.value = player;

                const text =
                    document.createElement(
                        "span"
                    );

                text.textContent =
                    player;

                wrapper.appendChild(
                    radio
                );

                wrapper.appendChild(
                    text
                );

                container.appendChild(
                    wrapper
                );

            }
        );

    }

    function getSelectedDealer() {

        const selected =
            document.querySelector(
                'input[name="dealer"]:checked'
            );

        if (!selected) {

            return null;

        }

        return selected.value;

    }

    /* ======================================================
       Sitzordnung Dialog
    ====================================================== */

    function renderSeatOrder() {

        const list =
            document.getElementById(
                "seatOrderList"
            );

        if (!list) {

            return;

        }

        list.innerHTML = "";

        seatingOrder.forEach(
            (
                player,
                index
            ) => {

                const li =
                    document.createElement(
                        "li"
                    );

                const label =
                    document.createElement(
                        "span"
                    );

                label.textContent =
                    `${index + 1}. ${player}`;

                const controls =
                    document.createElement(
                        "div"
                    );

                const upButton =
                    document.createElement(
                        "button"
                    );

                upButton.type =
                    "button";

                upButton.textContent =
                    "▲";

                upButton.disabled =
                    index === 0;

                upButton.addEventListener(
                    "click",
                    () => {

                        movePlayerUp(
                            index
                        );

                    }
                );

                const downButton =
                    document.createElement(
                        "button"
                    );

                downButton.type =
                    "button";

                downButton.textContent =
                    "▼";

                downButton.disabled =
                    index ===
                    seatingOrder.length - 1;

                downButton.addEventListener(
                    "click",
                    () => {

                        movePlayerDown(
                            index
                        );

                    }
                );

                controls.appendChild(
                    upButton
                );

                controls.appendChild(
                    downButton
                );

                li.appendChild(
                    label
                );

                li.appendChild(
                    controls
                );

                list.appendChild(
                    li
                );

            }
        );

    }

    function movePlayerUp(index) {

        if (index <= 0) {

            return;

        }

        [
            seatingOrder[index - 1],
            seatingOrder[index]
        ] = [
            seatingOrder[index],
            seatingOrder[index - 1]
        ];

        renderSeatOrder();

    }

    function movePlayerDown(index) {

        if (
            index >=
            seatingOrder.length - 1
        ) {

            return;

        }

        [
            seatingOrder[index + 1],
            seatingOrder[index]
        ] = [
            seatingOrder[index],
            seatingOrder[index + 1]
        ];

        renderSeatOrder();

    }

    /* ======================================================
       Reset
    ====================================================== */

    function reset() {

        players = [];
        seatingOrder = [];

        startingDealer = null;
        currentDealer = null;

    }

    /* ======================================================
       Public API
    ====================================================== */

    return {

        setPlayers,
        getPlayers,

        setSeatingOrder,
        getSeatingOrder,

        setStartingDealer,
        getStartingDealer,

        setCurrentDealer,
        getCurrentDealer,

        advanceDealer,

        getPausedPlayer,
        getActivePlayers,
        isActivePlayer,

        renderDealerSelection,
        getSelectedDealer,

        renderSeatOrder,

        reset

    };

})();