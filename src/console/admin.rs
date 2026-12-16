use laravel::console::{Console, command};
use laravel::model::{create, update};

use crate::models::User;

/// Create or promote an admin user account.
#[command("admin:create")]
pub async fn create_admin(
    /// Admin display name.
    name: String,
    /// Admin login email address.
    email: String,
    /// Admin password (min 8 chars).
    password: String,
    console: &mut Console,
) -> laravel::Result<()> {
    let email = email.trim().to_lowercase();

    if password.chars().count() < 8
        || !password.chars().any(char::is_alphabetic)
        || !password.chars().any(char::is_numeric)
    {
        console.error("Password minimal 8 karakter serta mengandung huruf dan angka.");
        return Ok(());
    }

    if let Some(mut existing) = User::first_where(User::email.eq(&email)).await? {
        update!(existing {
            name: &name,
            password: &password,
            role: "admin",
        })
        .await?;

        console.success(format!("Akun admin `{email}` berhasil diperbarui."));
        return Ok(());
    }

    create!(User {
        name: &name,
        email: &email,
        email_verified_at: laravel::now(),
        password: &password,
        role: "admin",
    })
    .await?;

    console.success(format!("Akun admin `{email}` berhasil dibuat."));

    Ok(())
}
