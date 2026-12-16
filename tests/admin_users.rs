use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_and_non_admins_cannot_access_user_management(app: Application) -> laravel::Result<()> {
    let member = User::factory().member().create().await?;

    app.get("/admin/users").await.assert_redirect_to("/admin/login");

    app.get("/admin/users").acting_as(&member).await.assert_forbidden();

    app.post("/admin/users")
        .acting_as(&member)
        .json(json!({
            "name": "Baru",
            "email": "baru@kkn.ac.id",
            "password": "password123",
            "role": "admin"
        }))
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_users_and_roles_with_self_protection(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.get("/admin/users")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Users/Index");

    app.post("/admin/users")
        .acting_as(&admin)
        .json(json!({
            "name": "Sekretaris KKN",
            "email": "sekretaris@kkn.ac.id",
            "password": "password123",
            "role": "member"
        }))
        .await
        .assert_redirect();

    let created = User::first_where(User::email.eq("sekretaris@kkn.ac.id"))
        .await?
        .expect("new user should exist");
    assert_eq!(created.role, "member");

    app.get("/admin").acting_as(&created).await.assert_forbidden();

    app.patch(format!("/admin/users/{}", created.id))
        .acting_as(&admin)
        .json(json!({ "role": "admin" }))
        .await
        .assert_redirect();

    let promoted = User::find_or_fail(created.id).await?;
    assert_eq!(promoted.role, "admin");

    app.get("/admin").acting_as(&promoted).await.assert_ok();

    app.patch(format!("/admin/users/{}", admin.id))
        .acting_as(&admin)
        .json(json!({ "role": "member" }))
        .await
        .assert_invalid(&["role"]);

    app.delete(format!("/admin/users/{}", admin.id))
        .acting_as(&admin)
        .await
        .assert_forbidden();

    app.delete(format!("/admin/users/{}", promoted.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_model_missing(&promoted).await;

    Ok(())
}
