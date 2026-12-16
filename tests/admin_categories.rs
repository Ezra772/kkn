use app::models::{Activity, Category, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admin_can_crud_categories_and_protect_in_use_categories(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.get("/admin/categories")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Categories/Index");

    app.post("/admin/categories")
        .acting_as(&admin)
        .json(json!({ "name": "Teknologi" }))
        .await
        .assert_redirect();

    let category = Category::first_where(Category::slug.eq("teknologi"))
        .await?
        .expect("category should exist");

    app.patch(format!("/admin/categories/{}", category.id))
        .acting_as(&admin)
        .json(json!({ "name": "Teknologi Tepat Guna" }))
        .await
        .assert_redirect();

    let updated = Category::find_or_fail(category.id).await?;
    assert_eq!(updated.name, "Teknologi Tepat Guna");
    assert_eq!(updated.slug, "teknologi-tepat-guna");

    create!(Activity::factory().published() {
        category: &updated,
        user: &admin,
    })
    .await?;

    app.delete(format!("/admin/categories/{}", updated.id))
        .acting_as(&admin)
        .await
        .assert_invalid(&["category"]);

    app.assert_model_exists(&updated).await;

    let unused = create!(Category {
        name: "Sementara",
        slug: "sementara",
    })
    .await?;

    app.delete(format!("/admin/categories/{}", unused.id))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_model_missing(&unused).await;

    Ok(())
}
