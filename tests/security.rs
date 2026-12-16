use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn security_headers_are_applied_to_public_and_admin_responses(app: Application) -> laravel::Result<()> {
    let public_res = app.get("/").await;
    public_res.assert_ok();
    assert_eq!(public_res.header("x-frame-options"), Some("SAMEORIGIN"));
    assert_eq!(public_res.header("x-content-type-options"), Some("nosniff"));
    assert_eq!(
        public_res.header("referrer-policy"),
        Some("strict-origin-when-cross-origin")
    );
    assert_eq!(public_res.header("x-permitted-cross-domain-policies"), Some("none"));
    assert_eq!(public_res.header("cross-origin-opener-policy"), Some("same-origin"));

    let permissions = public_res.header("permissions-policy").unwrap_or_default();
    assert!(permissions.contains("camera=()"));
    assert!(permissions.contains("microphone=()"));

    let csp = public_res.header("content-security-policy").unwrap_or_default();
    assert!(csp.contains("frame-ancestors 'self'"));
    assert!(csp.contains("object-src 'none'"));
    assert!(csp.contains("base-uri 'self'"));
    assert!(csp.contains("form-action 'self'"));

    let admin = User::factory().create().await?;
    let admin_res = app.get("/admin").acting_as(&admin).await;
    admin_res.assert_ok();
    let cache_control = admin_res.header("cache-control").unwrap_or_default();
    assert!(cache_control.contains("no-store"));

    Ok(())
}

#[laravel::test]
async fn admin_login_is_rate_limited_after_repeated_failures(app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "admin@kkn.ac.id",
        password: "Password123",
    })
    .await?;

    for _ in 0..5 {
        app.post("/admin/login")
            .form([("email", "admin@kkn.ac.id"), ("password", "wrong-password")])
            .await
            .assert_invalid(&["email"]);
    }

    app.post("/admin/login")
        .form([("email", "admin@kkn.ac.id"), ("password", "wrong-password")])
        .await
        .assert_status(429);

    for i in 0..9 {
        let email = format!("probe{i}@kkn.ac.id");
        app.post("/admin/login")
            .form([("email", email.as_str()), ("password", "wrong-password")])
            .await
            .assert_invalid(&["email"]);
    }

    app.post("/admin/login")
        .form([("email", "probe-final@kkn.ac.id"), ("password", "wrong-password")])
        .await
        .assert_status(429);

    Ok(())
}

#[laravel::test]
async fn creating_users_requires_alphanumeric_password(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Anggota Lemah",
            "email": "lemah1@kkn.ac.id",
            "password": "password",
            "role": "member"
        }))
        .await
        .assert_invalid(&["password"]);

    app.post("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Anggota Angka",
            "email": "lemah2@kkn.ac.id",
            "password": "12345678",
            "role": "member"
        }))
        .await
        .assert_invalid(&["password"]);

    app.post("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Anggota Kuat",
            "email": "kuat@kkn.ac.id",
            "password": "Password1",
            "role": "member"
        }))
        .await
        .assert_redirect();

    Ok(())
}

#[laravel::test]
async fn settings_update_rejects_unsafe_team_photo_urls(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    for bad_url in ["javascript:alert(1)", "data:text/html,<script>", "//evil.example/x.png"] {
        app.put("/admin/settings")
            .acting_as(&admin)
            .json(json!({
                "kkn_name": "KKN Nusantara",
                "village_name": "Desa Sukamaju",
                "period": "Juli - Agustus 2026",
                "hero_description": "Deskripsi singkat program KKN di Desa Sukamaju.",
                "work_programs_count": 12,
                "about_theme": "Mengabdi dan Berinovasi",
                "about_vision": "Visi desa mandiri.",
                "about_mission": "Misi pemberdayaan warga.",
                "about_village_profile": "Profil Desa Sukamaju.",
                "dpl_name": "Dr. Ahmad",
                "team_members": [
                    {
                        "name": "Budi",
                        "division": "Humas",
                        "role": "Anggota",
                        "photo": bad_url
                    }
                ]
            }))
            .await
            .assert_invalid(&["team_members"]);
    }

    Ok(())
}
