use app::jobs::OptimizeUploadedImage;
use app::models::{Activity, ActivityStatus, Category, User};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::{queue, storage};

#[laravel::test]
async fn admin_can_create_update_and_delete_activities(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let category = create!(Category {
        name: "Lingkungan",
        slug: "lingkungan",
    })
    .await?;
    let queue = queue::fake();
    let disk = storage::fake("public")?;

    let category_id = category.id.to_string();

    app.post("/admin/activities")
        .acting_as(&admin)
        .attach("cover_image", Attachment::fake_image("cover.png", 800, 500))
        .form([
            ("title", "Bank Sampah Dusun Melati"),
            ("category_id", category_id.as_str()),
            ("excerpt", "Pelatihan pemilahan sampah warga."),
            ("content", "Kegiatan berlangsung lancar bersama 40 warga."),
            ("event_date", "2026-07-20"),
            ("status", "published"),
        ])
        .await
        .assert_redirect_to("/admin/activities");

    let activity = Activity::first_where(Activity::title.eq("Bank Sampah Dusun Melati"))
        .await?
        .expect("activity should be created");

    assert_eq!(activity.status, ActivityStatus::Published);
    let cover_path = activity.cover_image.clone().expect("cover should exist");
    disk.assert_exists(&cover_path).await;

    queue.assert_pushed_where::<OptimizeUploadedImage>(|job| job.path == cover_path);

    app.put(format!("/admin/activities/{}", activity.id))
        .acting_as(&admin)
        .form([
            ("title", "Bank Sampah Dusun Melati (Revisi)"),
            ("category_id", category_id.as_str()),
            ("excerpt", "Pembaruan laporan kegiatan."),
            ("content", "Konten diperbarui."),
            ("event_date", "2026-07-21"),
            ("status", "draft"),
        ])
        .await
        .assert_redirect_to("/admin/activities");

    let updated = Activity::find_or_fail(activity.id).await?;
    assert_eq!(updated.title, "Bank Sampah Dusun Melati (Revisi)");
    assert_eq!(updated.status, ActivityStatus::Draft);

    app.delete(format!("/admin/activities/{}", activity.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/activities");

    app.assert_model_missing(&activity).await;
    disk.assert_missing(&cover_path).await;

    Ok(())
}

#[laravel::test]
async fn activity_creation_validates_required_fields(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/admin/activities")
        .acting_as(&admin)
        .form([("title", ""), ("status", "draft")])
        .await
        .assert_invalid(&["title", "category_id", "excerpt", "content", "event_date"]);

    Ok(())
}
