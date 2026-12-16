use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Activity, Category, CategoryPolicy, User};

#[derive(Serialize)]
struct CategoryItem {
    id: u64,
    name: String,
    slug: String,
    activities_count: u64,
}

#[laravel::input]
#[validate(authorize(CategoryPolicy::create))]
pub struct StoreCategory {
    #[validate(required, max_length(80))]
    pub name: String,
}

#[laravel::input]
#[validate(authorize(CategoryPolicy::update, route("category")))]
pub struct UpdateCategory {
    #[validate(required, max_length(80))]
    pub name: String,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(CategoryPolicy::view_any, ()).await?;

    let categories: Vec<CategoryItem> = Category::query()
        .with_count(Category::activities)
        .order_by(Category::name)
        .get()
        .await?
        .into_iter()
        .map(|cat| CategoryItem {
            id: cat.id,
            activities_count: cat.activities.count(),
            name: cat.name,
            slug: cat.slug,
        })
        .collect();

    Ok(inertia::render("Admin/Categories/Index", props! { categories }))
}

pub async fn store(Valid(form): Valid<StoreCategory>) -> laravel::Result<Redirect> {
    let slug = unique_category_slug(&form.name, None).await?;

    create!(Category { name: &form.name, slug }).await?;

    inertia::flash("toast", "Kategori berhasil ditambahkan.")?;

    Ok(Redirect::back())
}

pub async fn update(mut category: Category, Valid(form): Valid<UpdateCategory>) -> laravel::Result<Redirect> {
    let slug = unique_category_slug(&form.name, Some(category.id)).await?;

    update!(category { name: &form.name, slug }).await?;

    inertia::flash("toast", "Kategori berhasil diperbarui.")?;

    Ok(Redirect::back())
}

pub async fn destroy(Authenticated(user): Authenticated<User>, category: Category) -> laravel::Result<Redirect> {
    user.authorize(CategoryPolicy::delete, &category).await?;

    let has_activities = Activity::query()
        .filter(Activity::category_id.eq(category.id))
        .exists()
        .await?;

    if has_activities {
        invalid!(category => "Kategori tidak dapat dihapus karena masih memiliki kegiatan.");
    }

    category.delete().await?;

    inertia::flash("toast", "Kategori berhasil dihapus.")?;

    Ok(Redirect::back())
}

async fn unique_category_slug(name: &str, ignore_id: Option<u64>) -> laravel::Result<String> {
    let base = name.ascii().slug();
    let base = if base.is_empty() { "kategori".to_owned() } else { base };

    let mut candidate = base.clone();
    let mut counter = 2_u32;

    loop {
        let existing = Category::first_where(Category::slug.eq(&candidate)).await?;
        match existing {
            Some(found) if Some(found.id) != ignore_id => {
                candidate = format!("{base}-{counter}");
                counter += 1;
            }
            _ => return Ok(candidate),
        }
    }
}
