use app::models::{Activity, ActivityStatus, Category, Gallery};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn public_pages_render_without_login_and_hide_drafts(app: Application) -> laravel::Result<()> {
    let pendidikan = create!(Category {
        name: "Pendidikan",
        slug: "pendidikan",
    })
    .await?;
    let kesehatan = create!(Category {
        name: "Kesehatan",
        slug: "kesehatan",
    })
    .await?;

    let published = create!(Activity::factory().published() {
        category: &pendidikan,
        title: "Kelas Literasi Desa",
        slug: "kelas-literasi-desa",
        excerpt: "Belajar membaca bersama anak desa.",
    })
    .await?;

    let draft = create!(Activity::factory() {
        category: &kesehatan,
        title: "Rencana Posyandu Rahasia",
        slug: "rencana-posyandu-rahasia",
        status: ActivityStatus::Draft,
    })
    .await?;

    create!(Gallery::factory() {
        caption: "Kebersamaan warga",
        album_name: Some("Gotong Royong".to_owned()),
        is_featured: true,
    })
    .await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("stats.activitiesCount", 1)
        .has_count("recentActivities", 1)
        .equals("recentActivities.0.slug", &published.slug);

    app.get("/kegiatan")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Activities/Index")
        .equals("activities.total", 1);

    app.get("/kegiatan?q=Literasi&category=pendidikan")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Activities/Index")
        .equals("activities.total", 1);

    app.get("/kegiatan?category=kesehatan")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Activities/Index")
        .equals("activities.total", 0);

    app.get(format!("/kegiatan/{}", published.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Activities/Show")
        .equals("activity.title", &published.title);

    app.get(format!("/kegiatan/{}", draft.slug)).await.assert_not_found();

    app.get("/galeri")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Galleries/Index")
        .has("galleries");

    app.get("/galeri?album=Gotong%20Royong")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Galleries/Index")
        .has_count("galleries", 1);

    app.get("/tentang")
        .await
        .assert_ok()
        .assert_inertia()
        .component("About")
        .has("siteInfo");

    Ok(())
}
