use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::jobs::{ImageTarget, OptimizeUploadedImage};
use crate::models::{Activity, ActivityPolicy, ActivityStatus, Category, User};

#[laravel::query]
#[derive(Serialize)]
pub struct AdminActivityFilters {
    #[validate(max_length(100))]
    pub q: Option<String>,
    pub status: Option<ActivityStatus>,
    #[validate(min_value(1))]
    pub category_id: Option<u64>,
    #[default = 1]
    #[validate(min_value(1))]
    pub page: u32,
}

#[laravel::input(fills = Activity)]
#[validate(authorize(ActivityPolicy::create))]
pub struct StoreActivity {
    #[validate(required, max_length(200))]
    pub title: String,
    #[validate(required, exists(Category::id))]
    pub category_id: u64,
    #[validate(required, max_length(500))]
    pub excerpt: String,
    #[validate(required)]
    pub content: String,
    #[validate(required)]
    pub event_date: Date,
    pub status: ActivityStatus,
    #[fill(skip)]
    #[validate(image, max_kilobytes(5120))]
    pub cover_image: Option<UploadedFile>,
}

#[laravel::input(fills = Activity)]
#[validate(authorize(ActivityPolicy::update, route("activity")))]
pub struct UpdateActivity {
    #[validate(required, max_length(200))]
    pub title: String,
    #[validate(required, exists(Category::id))]
    pub category_id: u64,
    #[validate(required, max_length(500))]
    pub excerpt: String,
    #[validate(required)]
    pub content: String,
    #[validate(required)]
    pub event_date: Date,
    pub status: ActivityStatus,
    #[fill(skip)]
    #[validate(image, max_kilobytes(5120))]
    pub cover_image: Option<UploadedFile>,
    #[fill(skip)]
    #[serde(default)]
    pub remove_cover: bool,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<AdminActivityFilters>,
) -> laravel::Result<Page> {
    user.authorize(ActivityPolicy::view_any, ()).await?;

    let categories = Category::query().order_by(Category::name).get().await?;
    let search_term = filters.q.as_deref().map(str::trim).filter(|term| !term.is_empty());

    let activities = Activity::query()
        .with(Activity::category)
        .when_some(filters.status, |query, status| {
            query.filter(Activity::status.eq(status))
        })
        .when_some(filters.category_id, |query, cat_id| {
            query.filter(Activity::category_id.eq(cat_id))
        })
        .when_some(search_term, |query, term| {
            query.filter(Activity::title.contains(term) | Activity::excerpt.contains(term))
        })
        .order_by(Activity::event_date.desc())
        .order_by(Activity::id.desc())
        .paginate(12)
        .await?
        .appends(&filters)
        .map(|activity| activity.to_payload());

    Ok(inertia::render(
        "Admin/Activities/Index",
        props! {
            activities,
            categories,
            filters,
        },
    ))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(ActivityPolicy::create, ()).await?;

    let categories = Category::query().order_by(Category::name).get().await?;

    Ok(inertia::render(
        "Admin/Activities/Form",
        props! {
            categories,
            activity => Option::<crate::models::ActivityPayload>::None,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreActivity>,
) -> laravel::Result<Redirect> {
    let slug = unique_slug(&input.title, None).await?;

    let stored_cover = match &input.cover_image {
        Some(file) => Some(file.store("activities").disk("public").await?),
        None => None,
    };

    let activity = create!(Activity {
        user: &user,
        slug,
        cover_image: stored_cover.clone(),
        ..&input
    })
    .await?;

    if let Some(path) = stored_cover {
        OptimizeUploadedImage {
            target: ImageTarget::ActivityCover(activity.id),
            path,
        }
        .dispatch()
        .await?;
    }

    inertia::flash("toast", "Kegiatan berhasil ditambahkan.")?;

    Ok(redirect!(index))
}

pub async fn edit(Authenticated(user): Authenticated<User>, mut activity: Activity) -> laravel::Result<Page> {
    user.authorize(ActivityPolicy::update, &activity).await?;

    activity.load(Activity::category).await?;
    let categories = Category::query().order_by(Category::name).get().await?;

    Ok(inertia::render(
        "Admin/Activities/Form",
        props! {
            categories,
            activity => Some(activity.to_payload()),
        },
    ))
}

pub async fn update(mut activity: Activity, Valid(input): Valid<UpdateActivity>) -> laravel::Result<Redirect> {
    let old_cover = activity.cover_image.clone();

    let new_cover = match &input.cover_image {
        Some(file) => Some(file.store("activities").disk("public").await?),
        None => None,
    };

    let next_cover = if let Some(path) = &new_cover {
        Some(path.clone())
    } else if input.remove_cover {
        None
    } else {
        old_cover.clone()
    };

    update!(activity {
        cover_image: next_cover,
        ..&input
    })
    .await?;

    if new_cover.is_some() || input.remove_cover {
        delete_public_upload(old_cover.as_deref()).await?;
    }

    if let Some(path) = new_cover {
        OptimizeUploadedImage {
            target: ImageTarget::ActivityCover(activity.id),
            path,
        }
        .dispatch()
        .await?;
    }

    inertia::flash("toast", "Kegiatan berhasil diperbarui.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, activity: Activity) -> laravel::Result<Redirect> {
    user.authorize(ActivityPolicy::delete, &activity).await?;

    let cover = activity.cover_image.clone();
    activity.delete().await?;
    delete_public_upload(cover.as_deref()).await?;

    inertia::flash("toast", "Kegiatan berhasil dihapus.")?;

    Ok(redirect!(index))
}

async fn unique_slug(title: &str, ignore_id: Option<u64>) -> laravel::Result<String> {
    let base = title.ascii().slug();
    let base = if base.is_empty() {
        "kegiatan-kkn".to_owned()
    } else {
        base
    };

    let mut candidate = base.clone();
    let mut counter = 2_u32;

    loop {
        let existing = Activity::first_where(Activity::slug.eq(&candidate)).await?;
        match existing {
            Some(found) if Some(found.id) != ignore_id => {
                candidate = format!("{base}-{counter}");
                counter += 1;
            }
            _ => return Ok(candidate),
        }
    }
}

pub async fn delete_public_upload(path: Option<&str>) -> laravel::Result<()> {
    let Some(path) = path else {
        return Ok(());
    };

    if path.starts_with('/') || path.starts_with("http://") || path.starts_with("https://") {
        return Ok(());
    }

    storage::disk("public")?.delete(path).await?;

    Ok(())
}
