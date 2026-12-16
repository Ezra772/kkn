use laravel::head::{self, Head, OgImage};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Activity, ActivityStatus, Category};

#[laravel::query]
#[derive(Serialize)]
pub struct ActivityFilters {
    #[validate(max_length(100))]
    pub q: Option<String>,
    #[validate(max_length(100))]
    pub category: Option<String>,
    #[default = 1]
    #[validate(min_value(1))]
    pub page: u32,
}

pub async fn index(Query(filters): Query<ActivityFilters>) -> laravel::Result<Page> {
    let categories = Category::query().order_by(Category::name).get().await?;

    let selected_category_id = filters
        .category
        .as_deref()
        .map(str::trim)
        .filter(|slug| !slug.is_empty())
        .and_then(|slug| categories.iter().find(|c| c.slug == slug).map(|c| c.id));

    let search_term = filters.q.as_deref().map(str::trim).filter(|term| !term.is_empty());

    let activities = Activity::query()
        .with(Activity::category)
        .filter(Activity::is_published())
        .when(
            filters
                .category
                .as_deref()
                .map(str::trim)
                .is_some_and(|s| !s.is_empty()),
            |query| match selected_category_id {
                Some(id) => query.filter(Activity::category_id.eq(id)),
                None => query.filter(Activity::category_id.eq(0)),
            },
        )
        .when_some(search_term, |query, term| {
            query.filter(Activity::title.contains(term) | Activity::excerpt.contains(term))
        })
        .order_by(Activity::event_date.desc())
        .order_by(Activity::id.desc())
        .paginate(9)
        .await?
        .appends(&filters)
        .map(|activity| activity.to_payload());

    head::merge(
        Head::new()
            .title("Kegiatan KKN")
            .description("Daftar program kerja dan dokumentasi kegiatan KKN yang telah terlaksana."),
    );

    Ok(inertia::render(
        "Activities/Index",
        props! {
            activities,
            categories,
            filters,
        },
    ))
}

pub async fn show(mut activity: Activity) -> laravel::Result<Page> {
    if activity.status != ActivityStatus::Published {
        return Err(laravel::abort(404));
    }

    activity.load(Activity::category).await?;

    let related_activities: Vec<_> = Activity::query()
        .with(Activity::category)
        .filter(Activity::is_published() & Activity::id.ne(activity.id))
        .order_by(Activity::event_date.desc())
        .order_by(Activity::id.desc())
        .limit(3)
        .get()
        .await?
        .iter()
        .map(Activity::to_payload)
        .collect();

    let payload = activity.to_payload();

    let mut head = Head::new().title(&payload.title).description(&payload.excerpt);
    if let Some(cover_url) = &payload.cover_url {
        head = head.og_image(OgImage::new(cover_url).alt(&payload.title));
    }
    head::merge(head);

    Ok(inertia::render(
        "Activities/Show",
        props! {
            activity => payload,
            relatedActivities => related_activities,
        },
    ))
}
