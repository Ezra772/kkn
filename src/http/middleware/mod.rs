mod handle_inertia_requests;

use laravel::auth::Authenticated;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use handle_inertia_requests::HandleInertiaRequests;

use crate::models::{AdminPolicy, User};

#[middleware]
pub async fn security_headers(request: Request, next: Next) -> Response {
    let response = next.run(request).await;

    let csp = if laravel::config().app.debug {
        "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'; img-src 'self' data: blob: https:; font-src 'self' https://fonts.bunny.net data:; style-src 'self' 'unsafe-inline' https://fonts.bunny.net; script-src 'self' 'unsafe-inline' http://localhost:* http://127.0.0.1:*; connect-src 'self' ws://localhost:* ws://127.0.0.1:* http://localhost:* http://127.0.0.1:*"
    } else {
        "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'; img-src 'self' data: blob: https:; font-src 'self' https://fonts.bunny.net data:; style-src 'self' 'unsafe-inline' https://fonts.bunny.net; script-src 'self'; connect-src 'self'"
    };

    response
        .with_header("referrer-policy", "strict-origin-when-cross-origin")
        .with_header(
            "permissions-policy",
            "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
        )
        .with_header("x-permitted-cross-domain-policies", "none")
        .with_header("cross-origin-opener-policy", "same-origin")
        .with_header("content-security-policy", csp)
}

#[middleware]
pub async fn ensure_admin(
    Authenticated(user): Authenticated<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    if let Err(err) = user.authorize(AdminPolicy::access, ()).await {
        tracing::warn!(
            user_id = user.id,
            email = %user.email,
            path = request.path(),
            "Blocked non-admin access attempt to admin route"
        );
        return Err(err);
    }

    Ok(next.run(request).await)
}
