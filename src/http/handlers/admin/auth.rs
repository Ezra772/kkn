use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::http::handlers::admin::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct LoginForm {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Admin/Login", props! {})
}

pub async fn login(auth: Auth<User>, form: ValidRequest<LoginForm>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let ip = form.request().ip();
    let key = format!("admin-login:{}|{}", form.email.to_lowercase(), ip);

    if let Err(err) = rate_limit::check(&key, limit).await? {
        tracing::warn!(email = %form.email, ip = %ip, "Admin login rate limit exceeded");
        return Err(err.into());
    }

    let Some(user) = auth.validate(&form.email, &form.password).await? else {
        tracing::warn!(email = %form.email, ip = %ip, "Failed admin login attempt: invalid credentials");
        rate_limit::hit(&key, limit).await?;
        invalid!(email => "Email atau kata sandi tidak cocok.");
    };

    if !user.is_admin() {
        tracing::warn!(user_id = user.id, email = %user.email, ip = %ip, "Failed admin login attempt: non-admin account");
        rate_limit::hit(&key, limit).await?;
        invalid!(email => "Akun ini tidak memiliki akses administrator.");
    }

    auth.login(&user).remember(form.remember).await?;
    rate_limit::clear(&key).await?;
    tracing::info!(user_id = user.id, email = %user.email, ip = %ip, "Admin logged in");

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    if let Some(user) = auth.user().await? {
        tracing::info!(user_id = user.id, email = %user.email, "Admin logged out");
    }

    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/kkn/admin/login"))
}
