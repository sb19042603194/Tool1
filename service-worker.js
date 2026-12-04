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

    "./js/dealer.js",
    "./js/game.js",
    "./js/ui.js",

    "./assets/icons/icon-192.png",
    "./assets/icons/icon-512.png"

];

/* ==========================================================
   Installation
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
   Aktivierung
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

                        })

                    );

                })

        );

        self.clients.claim();

    }
);

/* ==========================================================
   Fetch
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
            .then(response => {

                if (
                    response
                ) {

                    return response;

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

                    caches.open(
                        CACHE_NAME
                    )
                    .then(cache => {

                        cache.put(
                            event.request,
                            responseClone
                        );

                    });

                    return networkResponse;

                })
                .catch(() => {

                    return caches.match(
                        "./index.html"
                    );

                });

            })

        );

    }
);