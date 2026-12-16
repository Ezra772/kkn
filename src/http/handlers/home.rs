use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use serde_json::json;

use crate::models::{Activity, Gallery, SiteSetting};

pub async fn show() -> laravel::Result<Page> {
    let site_info = SiteSetting::load_site_info().await?;

    let activities_count = Activity::query().filter(Activity::is_published()).count().await?;
    let galleries_count = Gallery::query().count().await?;

    let recent_activities: Vec<_> = Activity::query()
        .with(Activity::category)
        .filter(Activity::is_published())
        .order_by(Activity::event_date.desc())
        .order_by(Activity::id.desc())
        .limit(6)
        .get()
        .await?
        .iter()
        .map(Activity::to_payload)
        .collect();

    let featured_galleries: Vec<_> = Gallery::query()
        .order_by(Gallery::is_featured.desc())
        .order_by(Gallery::taken_date.desc())
        .order_by(Gallery::id.desc())
        .limit(6)
        .get()
        .await?
        .iter()
        .map(Gallery::to_payload)
        .collect();

    head::merge(Head::new().title("Beranda").description(&site_info.hero_description));

    let stats = json!({
        "programsCount": site_info.work_programs_count,
        "activitiesCount": activities_count,
        "galleriesCount": galleries_count,
    });

    Ok(inertia::render(
        "Home",
        props! {
            siteInfo => site_info,
            stats,
            recentActivities => recent_activities,
            featuredGalleries => featured_galleries,
        },
    ))
}
