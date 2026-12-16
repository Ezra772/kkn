use laravel::auth::Authenticated;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{Sometimes, invalid};

use crate::models::{User, UserPolicy};

#[laravel::input]
#[validate(authorize(UserPolicy::create))]
pub struct StoreUser {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(required, password)]
    pub password: Password,
    #[validate(required, one_of("admin", "member"))]
    pub role: String,
}

#[laravel::input]
#[validate(authorize(UserPolicy::update, route("user")))]
pub struct UpdateUser {
    #[validate(required, max_length(120))]
    pub name: Sometimes<String>,
    #[validate(required, one_of("admin", "member"))]
    pub role: Sometimes<String>,
    #[validate(password)]
    pub password: Option<Password>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(UserPolicy::view_any, ()).await?;

    let users = User::query().order_by(User::id).get().await?;

    Ok(inertia::render("Admin/Users/Index", props! { users }))
}

pub async fn store(
    Authenticated(actor): Authenticated<User>,
    Valid(form): Valid<StoreUser>,
) -> laravel::Result<Redirect> {
    let created = create!(User {
        name: &form.name,
        email: &form.email,
        email_verified_at: laravel::now(),
        password: &form.password,
        role: &form.role,
    })
    .await?;

    tracing::info!(
        actor_id = actor.id,
        target_id = created.id,
        target_email = %created.email,
        role = %created.role,
        "Admin created user account"
    );

    inertia::flash("toast", "Akun pengguna berhasil ditambahkan.")?;

    Ok(Redirect::back())
}

pub async fn update(
    Authenticated(actor): Authenticated<User>,
    mut target: User,
    Valid(form): Valid<UpdateUser>,
) -> laravel::Result<Redirect> {
    if let Some(next_role) = form.role.present() {
        if actor.id == target.id && next_role != "admin" {
            invalid!(role => "Anda tidak dapat menurunkan role akun Anda sendiri.");
        }
        update!(target { role: next_role }).await?;
        tracing::info!(
            actor_id = actor.id,
            target_id = target.id,
            role = %next_role,
            "Admin updated user role"
        );
    }

    if let Some(next_name) = form.name.present() {
        update!(target { name: next_name }).await?;
    }

    if let Some(next_password) = &form.password {
        update!(target {
            password: next_password
        })
        .await?;
        tracing::info!(actor_id = actor.id, target_id = target.id, "Admin reset user password");
    }

    inertia::flash("toast", "Data dan role pengguna berhasil diperbarui.")?;

    Ok(Redirect::back())
}

pub async fn destroy(Authenticated(actor): Authenticated<User>, target: User) -> laravel::Result<Redirect> {
    actor.authorize(UserPolicy::delete, &target).await?;

    tracing::warn!(
        actor_id = actor.id,
        target_id = target.id,
        target_email = %target.email,
        "Admin deleted user account"
    );

    target.delete().await?;

    inertia::flash("toast", "Akun pengguna berhasil dihapus.")?;

    Ok(Redirect::back())
}
