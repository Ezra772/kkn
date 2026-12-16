use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Activity, AdminPolicy, Category, Gallery, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::access, ()).await?;

    let published_count = Activity::query().filter(Activity::is_published()).count().await?;
    let draft_count = Activity::query().filter(Activity::is_draft()).count().await?;
    let galleries_count = Gallery::query().count().await?;
    let featured_galleries_count = Gallery::query().filter(Gallery::is_featured.eq(true)).count().await?;
    let categories_count = Category::query().count().await?;

    let recent_activities: Vec<_> = Activity::query()
        .with(Activity::category)
        .order_by(Activity::updated_at.desc())
        .order_by(Activity::id.desc())
        .limit(5)
        .get()
        .await?
        .iter()
        .map(Activity::to_payload)
        .collect();

    let recent_galleries: Vec<_> = Gallery::query()
        .order_by(Gallery::id.desc())
        .limit(6)
        .get()
        .await?
        .iter()
        .map(Gallery::to_payload)
        .collect();

    let summary = json!({
        "publishedActivities": published_count,
        "draftActivities": draft_count,
        "totalActivities": published_count + draft_count,
        "totalGalleries": galleries_count,
        "featuredGalleries": featured_galleries_count,
        "totalCategories": categories_count,
    });

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            summary,
            recentActivities => recent_activities,
            recentGalleries => recent_galleries,
        },
    ))
}
