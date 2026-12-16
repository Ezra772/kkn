use std::collections::BTreeSet;

use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::Sometimes;
use serde::Serialize;

use crate::http::handlers::admin::activities::delete_public_upload;
use crate::jobs::{ImageTarget, OptimizeUploadedImage};
use crate::models::{Gallery, GalleryPolicy, User};

#[laravel::query]
#[derive(Serialize)]
pub struct AdminGalleryFilters {
    #[validate(max_length(100))]
    pub album: Option<String>,
}

#[laravel::input]
#[validate(authorize(GalleryPolicy::create))]
pub struct StoreGalleries {
    #[validate(required, min_items(1), max_items(15), each(image, max_kilobytes(8192)))]
    pub photos: Vec<UploadedFile>,
    #[validate(max_length(255))]
    pub caption: Option<String>,
    #[validate(max_length(100))]
    pub album_name: Option<String>,
    pub taken_date: Option<Date>,
    #[serde(default)]
    pub is_featured: bool,
}

#[laravel::input(fills = Gallery)]
#[validate(authorize(GalleryPolicy::update, route("gallery")))]
pub struct UpdateGallery {
    #[validate(required, max_length(255))]
    pub caption: Sometimes<String>,
    #[validate(max_length(100))]
    pub album_name: Sometimes<Option<String>>,
    pub taken_date: Sometimes<Option<Date>>,
    pub is_featured: Sometimes<bool>,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<AdminGalleryFilters>,
) -> laravel::Result<Page> {
    user.authorize(GalleryPolicy::view_any, ()).await?;

    let raw_albums: Vec<Option<String>> = Gallery::query()
        .filter(Gallery::album_name.is_not_null())
        .order_by(Gallery::album_name)
        .pluck(Gallery::album_name)
        .await?;

    let albums: Vec<String> = raw_albums
        .into_iter()
        .flatten()
        .map(|name| name.trim().to_owned())
        .filter(|name| !name.is_empty())
        .collect::<BTreeSet<_>>()
        .into_iter()
        .collect();

    let selected_album = filters
        .album
        .as_deref()
        .map(str::trim)
        .filter(|album| !album.is_empty());

    let galleries: Vec<_> = Gallery::query()
        .when_some(selected_album, |query, album| {
            query.filter(Gallery::album_name.eq(album))
        })
        .order_by(Gallery::id.desc())
        .get()
        .await?
        .iter()
        .map(Gallery::to_payload)
        .collect();

    Ok(inertia::render(
        "Admin/Galleries/Index",
        props! {
            galleries,
            albums,
            filters,
        },
    ))
}

pub async fn store(Valid(input): Valid<StoreGalleries>) -> laravel::Result<Redirect> {
    let count = input.photos.len();
    let base_caption = input.caption.as_deref().map(str::trim).filter(|c| !c.is_empty());
    let album_name = input
        .album_name
        .as_deref()
        .map(str::trim)
        .filter(|a| !a.is_empty())
        .map(str::to_owned);

    for (idx, file) in input.photos.iter().enumerate() {
        let caption = match base_caption {
            Some(c) if count > 1 => format!("{c} ({})", idx + 1),
            Some(c) => c.to_owned(),
            None => default_caption_from_file(file),
        };

        let path = file.store("galleries").disk("public").await?;

        let gallery = create!(Gallery {
            caption,
            image_path: path.clone(),
            album_name: album_name.clone(),
            taken_date: input.taken_date,
            is_featured: input.is_featured,
        })
        .await?;

        OptimizeUploadedImage {
            target: ImageTarget::Gallery(gallery.id),
            path,
        }
        .dispatch()
        .await?;
    }

    let message = if count == 1 {
        "1 foto berhasil diunggah ke galeri.".to_owned()
    } else {
        format!("{count} foto berhasil diunggah ke galeri.")
    };
    inertia::flash("toast", message)?;

    Ok(Redirect::back())
}

pub async fn update(mut gallery: Gallery, Valid(input): Valid<UpdateGallery>) -> laravel::Result<Redirect> {
    update!(gallery { ..input }).await?;

    inertia::flash("toast", "Informasi foto berhasil diperbarui.")?;

    Ok(Redirect::back())
}

pub async fn destroy(Authenticated(user): Authenticated<User>, gallery: Gallery) -> laravel::Result<Redirect> {
    user.authorize(GalleryPolicy::delete, &gallery).await?;

    let path = gallery.image_path.clone();
    gallery.delete().await?;
    delete_public_upload(Some(&path)).await?;

    inertia::flash("toast", "Foto berhasil dihapus dari galeri.")?;

    Ok(Redirect::back())
}

fn default_caption_from_file(file: &UploadedFile) -> String {
    let raw = file.client_name();
    let stem = raw
        .rsplit_once('.')
        .map(|(name, _)| name)
        .unwrap_or(raw)
        .replace(['-', '_'], " ");
    let trimmed = stem.trim();

    if trimmed.is_empty() {
        "Dokumentasi Kegiatan KKN".to_owned()
    } else {
        trimmed.limit(120)
    }
}
