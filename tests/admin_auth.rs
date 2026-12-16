use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_hitting_admin_routes_are_redirected_to_login(app: Application) -> laravel::Result<()> {
    app.get("/admin").await.assert_redirect_to("/admin/login");

    app.get("/admin/activities").await.assert_redirect_to("/admin/login");

    app.get("/admin/galleries").await.assert_redirect_to("/admin/login");

    app.get("/admin/settings").await.assert_redirect_to("/admin/login");

    app.post("/admin/activities")
        .form([("title", "Tidak Sah")])
        .await
        .assert_redirect_to("/admin/login");

    Ok(())
}

#[laravel::test]
async fn public_registration_routes_do_not_exist(app: Application) -> laravel::Result<()> {
    app.get("/register").await.assert_not_found();
    app.post("/register")
        .form([
            ("name", "Hacker"),
            ("email", "hacker@example.com"),
            ("password", "password123"),
        ])
        .await
        .assert_not_found();
    app.get("/admin/register").await.assert_not_found();
    app.post("/admin/register").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn non_admin_users_are_blocked_from_admin_panel(app: Application) -> laravel::Result<()> {
    let member = create!(User::factory().member() {
        password: "password",
    })
    .await?;

    app.post("/admin/login")
        .form([("email", member.email.as_str()), ("password", "password")])
        .await
        .assert_invalid(&["email"])
        .assert_guest();

    app.get("/admin").acting_as(&member).await.assert_forbidden();

    app.get("/admin/activities").acting_as(&member).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_login_and_logout(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory() {
        email: "admin@kkn.ac.id",
        password: "secret-password",
    })
    .await?;

    app.get("/admin/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Login");

    let login_res = app
        .post("/admin/login")
        .form([("email", "admin@kkn.ac.id"), ("password", "secret-password")])
        .await;

    login_res.assert_redirect_to("/admin").assert_authenticated_as(&admin);

    app.get("/admin")
        .with_cookies_from(&login_res)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard");

    app.post("/admin/logout")
        .with_cookies_from(&login_res)
        .await
        .assert_redirect_to("/admin/login")
        .assert_guest();

    Ok(())
}
