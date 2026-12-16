use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{SiteSetting, User};

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let site_info = SiteSetting::load_site_info().await?;

        Ok(props! {
            name => site_info.kkn_name.clone(),
            site => json!({
                "kkn_name": site_info.kkn_name,
                "village_name": site_info.village_name,
                "period": site_info.period,
            }),
            auth => json!({
                "user": user,
            }),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
        })
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
