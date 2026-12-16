use std::io::Cursor;

use app::jobs::{ImageTarget, OptimizeUploadedImage};
use app::models::{Activity, Gallery};
use image::{ImageFormat, Rgba, RgbaImage};
use laravel::model::create;
use laravel::storage;
use laravel::testing::prelude::*;

#[laravel::test]
async fn optimize_uploaded_image_job_converts_png_to_webp(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;

    let mut img = RgbaImage::new(2000, 1000);
    for pixel in img.pixels_mut() {
        *pixel = Rgba([5, 150, 105, 255]);
    }
    let mut png_bytes = Vec::new();
    img.write_to(&mut Cursor::new(&mut png_bytes), ImageFormat::Png)
        .expect("encode png");

    let gallery_path = "galleries/sample.png";
    disk.put(gallery_path, png_bytes.clone()).await?;
    let gallery = create!(Gallery::factory() {
        image_path: gallery_path,
    })
    .await?;

    let cover_path = "activities/cover.png";
    disk.put(cover_path, png_bytes).await?;
    let activity = create!(Activity::factory() {
        cover_image: Some(cover_path.to_owned()),
    })
    .await?;

    app.job(OptimizeUploadedImage {
        target: ImageTarget::Gallery(gallery.id),
        path: gallery_path.to_owned(),
    })
    .await
    .assert_succeeded();

    app.job(OptimizeUploadedImage {
        target: ImageTarget::ActivityCover(activity.id),
        path: cover_path.to_owned(),
    })
    .await
    .assert_succeeded();

    disk.assert_exists("galleries/sample.webp").await;
    disk.assert_missing(gallery_path).await;
    disk.assert_exists("activities/cover.webp").await;
    disk.assert_missing(cover_path).await;

    let updated_gallery = Gallery::find_or_fail(gallery.id).await?;
    assert_eq!(updated_gallery.image_path, "galleries/sample.webp");

    let updated_activity = Activity::find_or_fail(activity.id).await?;
    assert_eq!(updated_activity.cover_image.as_deref(), Some("activities/cover.webp"));

    Ok(())
}
