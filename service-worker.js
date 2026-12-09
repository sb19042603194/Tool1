/* ==========================================================
   service-worker.js
   Yachtclub Doppelkopfabend
========================================================== */

const CACHE_NAME =
    "yachtclub-doko-v1";

const APP_FILES = [

    "./",

    "./index.html",

    "./manifest.json",

    "./css/app.css",

    "./js/app.js",
    "./js/dealer.js",
    "./js/game.js",
    "./js/ui.js",

    "./assets/icons/icon-192.svg",
    "./assets/icons/icon-512.svg"

];

/* ==========================================================
   INSTALL
========================================================== */

self.addEventListener(
    "install",
    event => {

        event.waitUntil(

            caches
                .open(CACHE_NAME)
                .then(cache => {

                    return cache.addAll(
                        APP_FILES
                    );

                })

        );

        self.skipWaiting();

    }
);

/* ==========================================================
   ACTIVATE
========================================================== */

self.addEventListener(
    "activate",
    event => {

        event.waitUntil(

            caches.keys()
                .then(keys => {

                    return Promise.all(

                        keys.map(key => {

                            if (
                                key !== CACHE_NAME
                            ) {

                                return caches.delete(
                                    key
                                );

                            }

                            return Promise.resolve();

                        })

                    );

                })

        );

        self.clients.claim();

    }
);

/* ==========================================================
   FETCH
========================================================== */

self.addEventListener(
    "fetch",
    event => {

        if (
            event.request.method !==
            "GET"
        ) {

            return;

        }

        event.respondWith(

            caches.match(
                event.request
            )
            .then(cachedResponse => {

                if (
                    cachedResponse
                ) {

                    return cachedResponse;

                }

                return fetch(
                    event.request
                )
                .then(networkResponse => {

                    if (
                        !networkResponse ||
                        networkResponse.status !== 200
                    ) {

                        return networkResponse;

                    }

                    const responseClone =
                        networkResponse.clone();

                    caches
                        .open(
                            CACHE_NAME
                        )
                        .then(cache => {

                            cache.put(
                                event.request,
                                responseClone
                            );

                        });

                    return networkResponse;

                });

            })
            .catch(() => {

                return caches.match(
                    "./index.html"
                );

            })

        );

    }
);