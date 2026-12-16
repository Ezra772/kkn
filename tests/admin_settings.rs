use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admin_can_update_site_settings(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.get("/admin/settings")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Settings");

    app.put("/admin/settings")
        .acting_as(&admin)
        .json(json!({
            "kkn_name": "KKN Mandiri Desa Harapan",
            "village_name": "Desa Harapan Jaya",
            "period": "Agustus - September 2026",
            "hero_description": "Deskripsi baru untuk halaman beranda.",
            "work_programs_count": 15,
            "about_theme": "Tema Baru",
            "about_vision": "Visi Baru",
            "about_mission": "1. Misi pertama",
            "about_village_profile": "Profil desa baru.",
            "dpl_name": "Dr. Siti Aminah",
            "team_members": [
                {
                    "name": "Budi",
                    "division": "Koordinator",
                    "role": "Informatika",
                    "photo": "/images/kkn/team-1.svg"
                }
            ]
        }))
        .await
        .assert_redirect();

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("siteInfo.kkn_name", "KKN Mandiri Desa Harapan")
        .equals("stats.programsCount", 15);

    app.get("/tentang")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("siteInfo.dpl_name", "Dr. Siti Aminah");

    Ok(())
}
