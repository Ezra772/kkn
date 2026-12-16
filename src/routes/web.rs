use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::{Head, Robots};
use laravel::http::middleware::{CacheHeaders, LimitUploads, Throttle};
use laravel::prelude::*;

use crate::http::handlers::{about, activities, admin, galleries, home};
use crate::http::middleware::ensure_admin;

pub fn routes(route: &mut Router) {
    // Native prefix /kkn — semua URL server lahir bener (inertia url, redirect, auth).
    route.prefix("/kkn").group(|route| {
        route
            .middleware(Throttle::per_minute(120).bucket("public"))
            .group(|route| {
                route.get("/", home::show);
                route.get("/kegiatan", activities::index);
                route.get("/kegiatan/{activity:slug}", activities::show);
                route.get("/galeri", galleries::index);
                route.get("/tentang", about::show);
            });

        route
            .with_head(Head::new().robots(Robots::None))
            .prefix("/admin")
            .group(|route| {
                route.middleware(RedirectIfAuthenticated).group(|route| {
                    route.get("/login", admin::auth::show_login);
                    route
                        .post("/login", admin::auth::login)
                        .middleware(Throttle::per_minute(15).bucket("admin-login"));
                });

                route
                    .middleware((
                        Authenticate,
                        ensure_admin,
                        Throttle::per_minute(60).bucket("admin"),
                        CacheHeaders::new().no_store(),
                    ))
                    .group(|route| {
                        route.post("/logout", admin::auth::logout);
                        route.get("/", admin::dashboard::show);

                        route.get("/activities", admin::activities::index);
                        route.get("/activities/create", admin::activities::create);
                        route.post("/activities", admin::activities::store);
                        route.get("/activities/{activity}/edit", admin::activities::edit);
                        route.put("/activities/{activity}", admin::activities::update);
                        route.patch("/activities/{activity}", admin::activities::update);
                        route.delete("/activities/{activity}", admin::activities::destroy);

                        route.get("/galleries", admin::galleries::index);
                        route
                            .post("/galleries", admin::galleries::store)
                            .middleware(LimitUploads::megabytes(64));
                        route.patch("/galleries/{gallery}", admin::galleries::update);
                        route.put("/galleries/{gallery}", admin::galleries::update);
                        route.delete("/galleries/{gallery}", admin::galleries::destroy);

                        route.get("/categories", admin::categories::index);
                        route.post("/categories", admin::categories::store);
                        route.put("/categories/{category}", admin::categories::update);
                        route.patch("/categories/{category}", admin::categories::update);
                        route.delete("/categories/{category}", admin::categories::destroy);

                        route.get("/users", admin::users::index);
                        route.post("/users", admin::users::store);
                        route.put("/users/{user}", admin::users::update);
                        route.patch("/users/{user}", admin::users::update);
                        route.delete("/users/{user}", admin::users::destroy);

                        route.get("/settings", admin::settings::edit);
                        route.put("/settings", admin::settings::update);
                    });
            });
    }); // /kkn

    route.fallback(async || laravel::abort(404));
}
