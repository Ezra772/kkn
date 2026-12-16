use app::jobs::OptimizeUploadedImage;
use app::models::{Gallery, User};
use laravel::http::client::Attachment;
use laravel::testing::prelude::*;
use laravel::{queue, storage};

#[laravel::test]
async fn admin_can_multi_upload_update_and_delete_galleries(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let queue = queue::fake();
    let disk = storage::fake("public")?;

    app.post("/admin/galleries")
        .acting_as(&admin)
        .attach("photos[]", Attachment::fake_image("momen-1.png", 640, 480))
        .attach("photos[]", Attachment::fake_image("momen-2.png", 640, 480))
        .form([
            ("caption", "Gotong royong balai desa"),
            ("album_name", "Gotong Royong"),
            ("taken_date", "2026-08-01"),
            ("is_featured", "true"),
        ])
        .await
        .assert_redirect();

    let items = Gallery::query().order_by(Gallery::id).get().await?;
    assert_eq!(items.len(), 2);
    assert_eq!(items[0].caption, "Gotong royong balai desa (1)");
    assert_eq!(items[1].caption, "Gotong royong balai desa (2)");
    assert!(items[0].is_featured);

    disk.assert_exists(&items[0].image_path).await;
    disk.assert_exists(&items[1].image_path).await;
    queue.assert_pushed_times::<OptimizeUploadedImage>(2);

    let first_id = items[0].id;
    let first_path = items[0].image_path.clone();

    app.patch(format!("/admin/galleries/{first_id}"))
        .acting_as(&admin)
        .json(json!({
            "caption": "Caption baru",
            "is_featured": false
        }))
        .await
        .assert_redirect();

    let updated = Gallery::find_or_fail(first_id).await?;
    assert_eq!(updated.caption, "Caption baru");
    assert!(!updated.is_featured);

    app.delete(format!("/admin/galleries/{first_id}"))
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_model_missing(&updated).await;
    disk.assert_missing(&first_path).await;

    Ok(())
}
