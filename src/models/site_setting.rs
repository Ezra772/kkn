use std::collections::HashMap;

use laravel::auth::policy;
use laravel::model::{model, row};
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::User;

#[model]
pub struct SiteSetting {
    pub id: u64,
    pub key: String,
    pub value: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

pub struct SiteSettingPolicy;

#[policy]
impl SiteSettingPolicy {
    pub fn update(user: &User) -> bool {
        user.is_admin()
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TeamMember {
    pub name: String,
    pub division: String,
    pub role: String,
    pub photo: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SiteInfo {
    pub kkn_name: String,
    pub village_name: String,
    pub period: String,
    pub hero_description: String,
    pub work_programs_count: u64,
    pub about_theme: String,
    pub about_vision: String,
    pub about_mission: String,
    pub about_village_profile: String,
    pub dpl_name: String,
    pub team_members: Vec<TeamMember>,
}

impl Default for SiteInfo {
    fn default() -> Self {
        Self {
            kkn_name: "KKN Tematik Nusantara".to_owned(),
            village_name: "Desa Sukamaju, Kec. Cisarua, Kab. Bogor".to_owned(),
            period: "1 Juli – 15 Agustus 2026".to_owned(),
            hero_description: "Mengabdi bersama masyarakat Desa Sukamaju melalui program pemberdayaan pendidikan, kesehatan keluarga, pelestarian lingkungan, dan penguatan ekonomi lokal.".to_owned(),
            work_programs_count: 12,
            about_theme: "Sinergi Inovasi Desa Mandiri Berkelanjutan".to_owned(),
            about_vision: "Mewujudkan kemandirian masyarakat Desa Sukamaju melalui kolaborasi teknologi tepat guna, literasi digital, dan penguatan potensi lokal.".to_owned(),
            about_mission: "1. Mendampingi pengembangan UMKM dan pemasaran produk unggulan desa.\n2. Mengaktifkan pojok baca serta bimbingan belajar kreatif bagi siswa SD dan SMP.\n3. Mengedukasi pengelolaan sampah terpilah dan penghijauan pekarangan warga.\n4. Mendukung posyandu remaja dan pemeriksaan kesehatan berkala bersama kader desa.".to_owned(),
            about_village_profile: "Desa Sukamaju terletak di kawasan perbukitan asri dengan mayoritas penduduk berprofesi sebagai petani hortikultura, pengrajin olahan pangan, dan pelaku usaha mikro. Memiliki 4 dusun dengan semangat gotong royong yang kuat, desa ini menyimpan potensi agrowisata dan ekonomi kreatif yang terus berkembang.".to_owned(),
            dpl_name: "Dr. Budi Santoso, M.Si.".to_owned(),
            team_members: vec![
                TeamMember {
                    name: "Raka Pratama".to_owned(),
                    division: "Koordinator Desa".to_owned(),
                    role: "Teknik Sipil".to_owned(),
                    photo: "/kkn/images/kkn/team-1.svg".to_owned(),
                },
                TeamMember {
                    name: "Nadia Putri".to_owned(),
                    division: "Sekretaris & Humas".to_owned(),
                    role: "Ilmu Komunikasi".to_owned(),
                    photo: "/kkn/images/kkn/team-2.svg".to_owned(),
                },
                TeamMember {
                    name: "Dimas Wijaya".to_owned(),
                    division: "Divisi Ekonomi & UMKM".to_owned(),
                    role: "Manajemen".to_owned(),
                    photo: "/kkn/images/kkn/team-3.svg".to_owned(),
                },
                TeamMember {
                    name: "Siti Rahmawati".to_owned(),
                    division: "Divisi Pendidikan".to_owned(),
                    role: "Pendidikan Bahasa".to_owned(),
                    photo: "/kkn/images/kkn/team-4.svg".to_owned(),
                },
                TeamMember {
                    name: "Aulia Hakim".to_owned(),
                    division: "Divisi Kesehatan".to_owned(),
                    role: "Kesehatan Masyarakat".to_owned(),
                    photo: "/kkn/images/kkn/team-5.svg".to_owned(),
                },
                TeamMember {
                    name: "Fajar Nugroho".to_owned(),
                    division: "Divisi Lingkungan & Media".to_owned(),
                    role: "Teknik Informatika".to_owned(),
                    photo: "/kkn/images/kkn/team-6.svg".to_owned(),
                },
            ],
        }
    }
}

impl SiteSetting {
    pub async fn load_site_info() -> laravel::Result<SiteInfo> {
        let rows = SiteSetting::all().await?;
        let map: HashMap<String, String> = rows.into_iter().map(|row| (row.key, row.value)).collect();

        let defaults = SiteInfo::default();
        let team_members = map
            .get("team_members")
            .and_then(|raw| serde_json::from_str::<Vec<TeamMember>>(raw).ok())
            .unwrap_or(defaults.team_members);

        let work_programs_count = map
            .get("work_programs_count")
            .and_then(|raw| raw.parse::<u64>().ok())
            .unwrap_or(defaults.work_programs_count);

        Ok(SiteInfo {
            kkn_name: map.get("kkn_name").cloned().unwrap_or(defaults.kkn_name),
            village_name: map.get("village_name").cloned().unwrap_or(defaults.village_name),
            period: map.get("period").cloned().unwrap_or(defaults.period),
            hero_description: map
                .get("hero_description")
                .cloned()
                .unwrap_or(defaults.hero_description),
            work_programs_count,
            about_theme: map.get("about_theme").cloned().unwrap_or(defaults.about_theme),
            about_vision: map.get("about_vision").cloned().unwrap_or(defaults.about_vision),
            about_mission: map.get("about_mission").cloned().unwrap_or(defaults.about_mission),
            about_village_profile: map
                .get("about_village_profile")
                .cloned()
                .unwrap_or(defaults.about_village_profile),
            dpl_name: map.get("dpl_name").cloned().unwrap_or(defaults.dpl_name),
            team_members,
        })
    }

    pub async fn save_pairs(pairs: Vec<(String, String)>) -> laravel::Result<()> {
        if pairs.is_empty() {
            return Ok(());
        }

        let rows: Vec<_> = pairs
            .into_iter()
            .map(|(key, value)| row!(SiteSetting { key, value }))
            .collect();

        SiteSetting::upsert(rows, [SiteSetting::key], [SiteSetting::value]).await?;

        Ok(())
    }
}
