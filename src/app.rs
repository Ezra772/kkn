use laravel::foundation::ApplicationBuilder;
use laravel::head::{Head, OgType, Robots};
use laravel::validation::PasswordRule;
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, security_headers};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_services(|app| {
            app.instance(PasswordRule::min(8).letters().numbers());
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_head(|head, config| {
            head.defaults(
                Head::new()
                    .description("Sistem Informasi dan Dokumentasi Kegiatan Kuliah Kerja Nyata (KKN).")
                    .canonical()
                    .og_type(OgType::Website)
                    .og_site_name(&config.app.name),
            );
            head.errors(Head::new().robots([Robots::NoIndex, Robots::Follow]));
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            // Percaya proxy nginx lokal: X-Forwarded-Proto/Host ikut, sehingga
            // redirect & inertia url lahir https (bukan http mixed-content).
            middleware.trust_proxies(["127.0.0.1"]);
            middleware.append(security_headers);
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
