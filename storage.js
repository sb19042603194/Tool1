/* ==========================================================
   storage.js
========================================================== */

const StorageManager = (() => {

    const STORAGE_VERSION = "1.0";

    const ACTIVE_GAME_KEY =
        "doko_active_game";

    const HISTORY_KEY =
        "doko_game_history";

    const SETTINGS_KEY =
        "doko_settings";

    /* =====================================================
       JSON HELPER
    ===================================================== */

    function safeParse(json) {

        try {

            return JSON.parse(json);

        } catch (error) {

            console.error(
                "JSON Parse Fehler:",
                error
            );

            return null;

        }

    }

    function save(key, value) {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

    }

    function load(key) {

        const value =
            localStorage.getItem(key);

        if (!value) {

            return null;

        }

        return safeParse(value);

    }

    /* =====================================================
       AKTIVES SPIEL
    ===================================================== */

    function saveActiveGame(gameSnapshot) {

        const payload = {

            version:
                STORAGE_VERSION,

            lastUpdate:
                new Date()
                    .toISOString(),

            game:
                gameSnapshot

        };

        save(
            ACTIVE_GAME_KEY,
            payload
        );

    }

    function loadActiveGame() {

        const data =
            load(
                ACTIVE_GAME_KEY
            );

        if (!data) {

            return null;

        }

        return data;

    }

    function clearActiveGame() {

        localStorage.removeItem(
            ACTIVE_GAME_KEY
        );

    }

    function hasActiveGame() {

        return (
            localStorage.getItem(
                ACTIVE_GAME_KEY
            ) !== null
        );

    }

    /* =====================================================
       AUTOSAVE
    ===================================================== */

    function autoSaveCurrentGame() {

        if (
            typeof App ===
            "undefined"
        ) {

            return;

        }

        const snapshot =
            App.createSaveObject();

        if (!snapshot) {

            return;

        }

        saveActiveGame(
            snapshot
        );

    }

    /* =====================================================
       WIEDERHERSTELLUNG
    ===================================================== */

    function restoreGame() {

        return loadActiveGame();

    }

    function getActiveGameMeta() {

        const activeGame =
            loadActiveGame();

        if (!activeGame) {

            return null;

        }

        return {

            lastUpdate:
                activeGame.lastUpdate,

            dealer:
                activeGame
                    ?.game
                    ?.dealerState
                    ?.currentDealer,

            round:
                activeGame
                    ?.game
                    ?.gameState
                    ?.roundNumber

        };

    }

    /* =====================================================
       HISTORIE
    ===================================================== */

    function getHistory() {

        const history =
            load(HISTORY_KEY);

        if (
            !history ||
            !Array.isArray(history)
        ) {

            return [];

        }

        return history;

    }

    function saveHistory(history) {

        save(
            HISTORY_KEY,
            history
        );

    }

    function addFinishedGame(result) {

        const history =
            getHistory();

        history.unshift({

            id:
                crypto.randomUUID(),

            timestamp:
                new Date()
                    .toISOString(),

            result:
                result

        });

        saveHistory(
            history
        );

    }

    function removeHistoryEntry(id) {

        const history =
            getHistory()
                .filter(
                    item =>
                        item.id !== id
                );

        saveHistory(
            history
        );

    }

    function clearHistory() {

        localStorage.removeItem(
            HISTORY_KEY
        );

    }

    /* =====================================================
       HISTORIENLISTE
    ===================================================== */

    function getHistoryEntries() {

        return getHistory()
            .map(entry => {

                const winner =
                    entry.result
                    ?.ranking?.[0]
                    ?.player || null;

                return {

                    id:
                        entry.id,

                    timestamp:
                        entry.timestamp,

                    winner:
                        winner,

                    rounds:
                        entry.result
                        ?.rounds
                        ?.length || 0

                };

            });

    }

    /* =====================================================
       EINSTELLUNGEN
    ===================================================== */

    function saveSettings(settings) {

        save(
            SETTINGS_KEY,
            settings
        );

    }

    function loadSettings() {

        const settings =
            load(
                SETTINGS_KEY
            );

        if (!settings) {

            return {

                version:
                    STORAGE_VERSION,

                darkMode:
                    false,

                historyEnabled:
                    true

            };

        }

        return settings;

    }

    /* =====================================================
       EXPORT
    ===================================================== */

    function exportHistory() {

        const exportObject = {

            version:
                STORAGE_VERSION,

            exportDate:
                new Date()
                    .toISOString(),

            history:
                getHistory()

        };

        return JSON.stringify(

            exportObject,

            null,

            2

        );

    }

    /* =====================================================
       IMPORT
    ===================================================== */

    function importHistory(json) {

        try {

            const imported =
                JSON.parse(json);

            if (

                !imported.history ||

                !Array.isArray(
                    imported.history
                )

            ) {

                throw new Error(
                    "Ungültige Datei"
                );

            }

            saveHistory(
                imported.history
            );

            return true;

        } catch (error) {

            console.error(
                error
            );

            return false;

        }

    }

    /* =====================================================
       STORAGE INFO
    ===================================================== */

    function getStorageStatistics() {

        const history =
            getHistory();

        const active =
            loadActiveGame();

        return {

            version:
                STORAGE_VERSION,

            historyCount:
                history.length,

            activeGame:
                active !== null,

            activeRounds:
                active
                    ?.game
                    ?.gameState
                    ?.rounds
                    ?.length || 0

        };

    }

    /* =====================================================
       DEBUG
    ===================================================== */

    function dumpStorage() {

        return {

            settings:
                loadSettings(),

            history:
                getHistory(),

            activeGame:
                loadActiveGame(),

            statistics:
                getStorageStatistics()

        };

    }

    /* =====================================================
       PUBLIC API
    ===================================================== */

    return {

        saveActiveGame,
        loadActiveGame,
        clearActiveGame,
        hasActiveGame,

        autoSaveCurrentGame,
        restoreGame,

        getActiveGameMeta,

        getHistory,
        saveHistory,
        addFinishedGame,
        removeHistoryEntry,
        clearHistory,
        getHistoryEntries,

        saveSettings,
        loadSettings,

        exportHistory,
        importHistory,

        getStorageStatistics,
        dumpStorage

    };

})();