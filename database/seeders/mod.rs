use laravel::db::seeder;
use laravel::model::{create, row};
use laravel::time::civil::Date;

use crate::models::{Activity, ActivityStatus, Category, Gallery, SiteInfo, SiteSetting, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let admin = User::first_or_create(
        User::email.eq("admin@kkn.ac.id"),
        create!(User {
            name: "Admin KKN",
            password: "password",
            email_verified_at: laravel::now(),
            role: "admin",
            ..
        }),
    )
    .await?;

    let categories_data = [
        ("Pendidikan", "pendidikan"),
        ("Kesehatan", "kesehatan"),
        ("Lingkungan", "lingkungan"),
        ("Ekonomi", "ekonomi"),
        ("Sosial", "sosial"),
    ];

    Category::upsert(
        categories_data.iter().map(|(name, slug)| {
            row!(Category {
                name: *name,
                slug: *slug
            })
        }),
        [Category::slug],
        [Category::name],
    )
    .await?;

    let categories = Category::all().await?;
    let cat_id = |slug: &str| {
        categories
            .iter()
            .find(|c| c.slug == slug)
            .map(|c| c.id)
            .unwrap_or(categories[0].id)
    };

    if SiteSetting::query().count().await? == 0 {
        let defaults = SiteInfo::default();
        let team_json = serde_json::to_string(&defaults.team_members)?;

        SiteSetting::save_pairs(vec![
            ("kkn_name".into(), defaults.kkn_name),
            ("village_name".into(), defaults.village_name),
            ("period".into(), defaults.period),
            ("hero_description".into(), defaults.hero_description),
            ("work_programs_count".into(), defaults.work_programs_count.to_string()),
            ("about_theme".into(), defaults.about_theme),
            ("about_vision".into(), defaults.about_vision),
            ("about_mission".into(), defaults.about_mission),
            ("about_village_profile".into(), defaults.about_village_profile),
            ("dpl_name".into(), defaults.dpl_name),
            ("team_members".into(), team_json),
        ])
        .await?;
    }

    let sample_activities = [
        (
            cat_id("pendidikan"),
            "Pojok Baca & Bimbingan Belajar Kreatif SD Sukamaju",
            "pojok-baca-bimbingan-belajar-kreatif-sd-sukamaju",
            "Menghadirkan ruang baca ramah anak dan kelas pendampingan literasi serta numerasi sore hari bagi siswa sekolah dasar.",
            "Program Pojok Baca & Bimbingan Belajar Kreatif hadir sebagai wadah peningkatan minat baca anak-anak Desa Sukamaju di luar jam sekolah.\n\nSelama empat pekan pelaksanaan, tim KKN bersama guru SDN 01 Sukamaju menata ulang ruang perpustakaan mini, mengkatalogkan lebih dari 350 buku bacaan anak, serta menyelenggarakan kelas belajar interaktif tiga kali seminggu.\n\nAntusiasme siswa terlihat dari meningkatnya kehadiran rata-rata 45 peserta setiap sesi. Kegiatan ditutup dengan lomba bercerita dan pameran karya tulis siswa bersama orang tua.",
            "/images/kkn/hero-desa.jpg",
            "2026-07-12",
            ActivityStatus::Published,
        ),
        (
            cat_id("kesehatan"),
            "Posyandu Remaja & Edukasi Gizi Seimbang Keluarga",
            "posyandu-remaja-edukasi-gizi-seimbang-keluarga",
            "Kolaborasi bersama bidan desa dan kader kesehatan dalam pemeriksaan berkala serta penyuluhan gizi seimbang.",
            "Kesehatan keluarga menjadi salah satu fokus utama pengabdian tim KKN di Desa Sukamaju. Bekerja sama dengan Puskesmas pembantu dan kader posyandu setempat, tim menyelenggarakan pemeriksaan tekanan darah, pengukuran indeks massa tubuh, serta edukasi pencegahan anemia remaja.\n\nPara ibu balita juga mendapatkan buku saku menu sehat berbasis bahan pangan lokal desa seperti bayam, jagung, dan tempe.\n\nSebanyak 82 warga dan 30 remaja hadir mengikuti kegiatan hingga sesi demo masak MPASI bergizi selesai.",
            "/images/kkn/pengabdian-main.jpg",
            "2026-07-18",
            ActivityStatus::Published,
        ),
        (
            cat_id("lingkungan"),
            "Gerakan Bank Sampah & Komposter Rumah Tangga",
            "gerakan-bank-sampah-komposter-rumah-tangga",
            "Pelatihan pemilahan sampah anorganik dan pembuatan komposter sederhana untuk mengurangi limbah rumah tangga.",
            "Penanganan sampah rumah tangga dimulai dari kesadaran memilah di tingkat keluarga. Tim KKN menginisiasi sosialisasi dan praktik pembuatan komposter ember tumpuk di 4 dusun.\n\nSelain mengolah sampah organik dapur menjadi pupuk cair tanaman pekarangan, warga juga diajak menyetorkan plastik dan kardus terpilah ke Bank Sampah Berkah Desa Sukamaju.\n\nPada pekan ketiga, terkumpul lebih dari 140 kg sampah anorganik terpilah yang langsung bernilai ekonomis bagi kas RT setempat.",
            "/images/kkn/activity-lingkungan.jpg",
            "2026-07-24",
            ActivityStatus::Published,
        ),
        (
            cat_id("ekonomi"),
            "Digitalisasi Kemasan & Pemasaran UMKM Olahan Singkong",
            "digitalisasi-kemasan-pemasaran-umkm-olahan-singkong",
            "Pendampingan branding produk, foto katalog, dan pembuatan akun toko daring bagi pelaku UMKM keripik desa.",
            "Desa Sukamaju memiliki puluhan perajin keripik singkong dan gula aren yang selama ini hanya dipasarkan secara konvensional di pasar kecamatan.\n\nDivisi Ekonomi & Media membantu merancang ulang identitas kemasan agar lebih higienis dan informatif, melakukan sesi foto produk profesional, serta mendaftarkan lokasi usaha ke Google Maps dan marketplace.\n\nHasilnya, 10 UMKM binaan kini memiliki katalog digital siap edar dan peningkatan pesanan daring sejak minggu pertama peluncuran.",
            "/images/kkn/activity-ekonomi.svg",
            "2026-07-29",
            ActivityStatus::Published,
        ),
        (
            cat_id("sosial"),
            "Kerja Bakti Revitalisasi Taman Desa & Jalan Sehat Warga",
            "kerja-bakti-revitalisasi-taman-desa-jalan-sehat-warga",
            "Kebersamaan mahasiswa KKN dan warga mempercantik taman balai desa yang dilanjutkan jalan sehat akhir pekan.",
            "Semangat gotong royong menjadi fondasi keberhasilan seluruh program kerja KKN. Bersama karang taruna dan perangkat desa, kami mengecat ulang gapura balai desa, memasang papan informasi wisata, serta menanam bibit bunga di sepanjang taman desa.\n\nKeesokan harinya, kegiatan dilanjutkan dengan jalan sehat keluarga yang diikuti lebih dari 250 warga dari seluruh RW.\n\nMomen ini mempererat hubungan kekeluargaan antara mahasiswa dan warga setempat.",
            "/images/kkn/activity-lingkungan.jpg",
            "2026-08-03",
            ActivityStatus::Published,
        ),
        (
            cat_id("pendidikan"),
            "Rencana Lokakarya Literasi Digital Perangkat Desa (Draft)",
            "rencana-lokakarya-literasi-digital-perangkat-desa",
            "Draf persiapan pelatihan pengelolaan arsip digital dan keamanan akun bagi staf administrasi kantor desa.",
            "Materi modul dan jadwal pendampingan sedang difinalisasi bersama sekretaris desa sebelum dipublikasikan.",
            "/images/kkn/activity-pendidikan.svg",
            "2026-08-10",
            ActivityStatus::Draft,
        ),
    ];

    for (category_id, title, slug, excerpt, content, cover_image, date_str, status) in sample_activities {
        let event_date: Date = date_str.parse()?;
        Activity::first_or_create(
            Activity::slug.eq(slug),
            create!(Activity {
                category_id,
                user_id: admin.id,
                title,
                excerpt,
                content,
                cover_image: Some(cover_image.to_owned()),
                event_date,
                status,
                ..
            }),
        )
        .await?;
    }

    if Gallery::query().count().await? == 0 {
        let sample_photos = [
            (
                "Panorama pagi Desa Sukamaju dari kawasan kebun edukasi warga",
                "/images/kkn/hero-desa.jpg",
                "Desa Sukamaju",
                "2026-07-12",
                true,
            ),
            (
                "Kebun edukasi dan jalur hijau pekarangan warga Dusun II",
                "/images/kkn/pengabdian-main.jpg",
                "Lingkungan",
                "2026-07-18",
                true,
            ),
            (
                "Penanaman bibit tanaman bersama warga dan karang taruna",
                "/images/kkn/activity-lingkungan.jpg",
                "Gotong Royong",
                "2026-07-24",
                true,
            ),
            (
                "Workshop foto produk dan kemasan baru UMKM olahan singkong",
                "/images/kkn/gallery-4.svg",
                "UMKM Desa",
                "2026-07-29",
                true,
            ),
            (
                "Gotong royong pengecatan taman balai desa bersama karang taruna",
                "/images/kkn/gallery-5.svg",
                "Gotong Royong",
                "2026-08-02",
                false,
            ),
            (
                "Keceriaan warga saat pelepasan jalan sehat Desa Sukamaju",
                "/images/kkn/gallery-6.svg",
                "Gotong Royong",
                "2026-08-03",
                false,
            ),
            (
                "Diskusi evaluasi mingguan tim KKN bersama Dosen Pembimbing Lapangan",
                "/images/kkn/gallery-7.svg",
                "Tim KKN",
                "2026-07-20",
                false,
            ),
            (
                "Penanaman bibit pohon buah di lahan pekarangan warga Dusun IV",
                "/images/kkn/gallery-8.svg",
                "Lingkungan",
                "2026-07-26",
                false,
            ),
        ];

        for (caption, image_path, album_name, date_str, is_featured) in sample_photos {
            let taken_date: Date = date_str.parse()?;
            create!(Gallery {
                caption,
                image_path,
                album_name: Some(album_name.to_owned()),
                taken_date: Some(taken_date),
                is_featured,
            })
            .await?;
        }
    }

    Ok(())
}
