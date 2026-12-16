use laravel::auth::policy;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::{Timestamp, civil::Date};
use serde::Serialize;

use crate::models::User;
use crate::models::activity::resolve_media_url;

#[model]
pub struct Gallery {
    pub id: u64,
    pub caption: String,
    pub image_path: String,
    pub album_name: Option<String>,
    pub taken_date: Option<Date>,
    #[default]
    pub is_featured: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Gallery {
    pub fn image_url(&self) -> String {
        resolve_media_url(&self.image_path)
    }

    pub fn to_payload(&self) -> GalleryPayload {
        GalleryPayload {
            id: self.id,
            caption: self.caption.clone(),
            image_url: self.image_url(),
            album_name: self.album_name.clone(),
            taken_date: self.taken_date,
            is_featured: self.is_featured,
            created_at: self.created_at,
        }
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct GalleryPayload {
    pub id: u64,
    pub caption: String,
    pub image_url: String,
    pub album_name: Option<String>,
    pub taken_date: Option<Date>,
    pub is_featured: bool,
    pub created_at: Timestamp,
}

pub struct GalleryPolicy;

#[policy]
impl GalleryPolicy {
    pub fn view_any(user: &User) -> bool {
        user.is_admin()
    }

    pub fn create(user: &User) -> bool {
        user.is_admin()
    }

    pub fn update(user: &User, _gallery: &Gallery) -> bool {
        user.is_admin()
    }

    pub fn delete(user: &User, _gallery: &Gallery) -> bool {
        user.is_admin()
    }
}

#[factory(Gallery)]
pub struct GalleryFactory;

impl GalleryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Gallery> {
        create!(Gallery {
            caption: fake.sentence(),
            image_path: format!("galleries/{}.webp", fake.unique().number::<u32>(1..99999)),
            album_name: Some("Dokumentasi Lapangan".to_owned()),
            taken_date: Some(laravel::now().date()),
            is_featured: false,
        })
    }

    pub fn featured(self) -> Self {
        self.state(|gallery, _| gallery.is_featured(true))
    }
}
