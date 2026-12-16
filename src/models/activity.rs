use laravel::auth::policy;
use laravel::db::Condition;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::{Timestamp, civil::Date};
use serde::{Deserialize, Serialize};

use crate::models::{Category, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ActivityStatus {
    Draft,
    Published,
}

#[model]
pub struct Activity {
    pub id: u64,
    pub category_id: u64,
    pub user_id: u64,
    pub title: String,
    pub slug: String,
    pub excerpt: String,
    pub content: String,
    pub cover_image: Option<String>,
    pub event_date: Date,
    #[default]
    pub status: ActivityStatus,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub category: BelongsTo<Category>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}

impl Activity {
    pub fn is_published() -> Condition {
        Activity::status.eq(ActivityStatus::Published)
    }

    pub fn is_draft() -> Condition {
        Activity::status.eq(ActivityStatus::Draft)
    }

    pub fn cover_url(&self) -> Option<String> {
        self.cover_image.as_deref().map(resolve_media_url)
    }

    pub fn to_payload(&self) -> ActivityPayload {
        ActivityPayload {
            id: self.id,
            category_id: self.category_id,
            title: self.title.clone(),
            slug: self.slug.clone(),
            excerpt: self.excerpt.clone(),
            content: self.content.clone(),
            cover_url: self.cover_url(),
            event_date: self.event_date,
            status: self.status,
            created_at: self.created_at,
            updated_at: self.updated_at,
            category: self.category.try_loaded().map(|c| CategorySummary {
                id: c.id,
                name: c.name.clone(),
                slug: c.slug.clone(),
            }),
        }
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct CategorySummary {
    pub id: u64,
    pub name: String,
    pub slug: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct ActivityPayload {
    pub id: u64,
    pub category_id: u64,
    pub title: String,
    pub slug: String,
    pub excerpt: String,
    pub content: String,
    pub cover_url: Option<String>,
    pub event_date: Date,
    pub status: ActivityStatus,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub category: Option<CategorySummary>,
}

pub fn resolve_media_url(path: &str) -> String {
    if path.starts_with('/') || path.starts_with("http://") || path.starts_with("https://") {
        path.to_owned()
    } else {
        format!("/kkn/storage/{path}")
    }
}

pub struct ActivityPolicy;

#[policy]
impl ActivityPolicy {
    pub fn view_any(user: &User) -> bool {
        user.is_admin()
    }

    pub fn create(user: &User) -> bool {
        user.is_admin()
    }

    pub fn update(user: &User, _activity: &Activity) -> bool {
        user.is_admin()
    }

    pub fn delete(user: &User, _activity: &Activity) -> bool {
        user.is_admin()
    }
}

#[factory(Activity)]
pub struct ActivityFactory;

impl ActivityFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Activity> {
        let title = fake.sentence();
        let slug = format!("{}-{}", title.slug(), fake.unique().number::<u32>(100..99999));

        create!(Activity {
            category: Category::factory(),
            user: User::factory(),
            title,
            slug,
            excerpt: fake.sentence(),
            content: fake.paragraphs(3),
            cover_image: None::<String>,
            event_date: laravel::now().date(),
            status: ActivityStatus::Draft,
        })
    }

    pub fn published(self) -> Self {
        self.state(|activity, _| activity.status(ActivityStatus::Published))
    }

    pub fn draft(self) -> Self {
        self.state(|activity, _| activity.status(ActivityStatus::Draft))
    }
}
