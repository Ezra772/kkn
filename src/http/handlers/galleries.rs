use std::collections::BTreeSet;

use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::Gallery;

#[laravel::query]
#[derive(Serialize)]
pub struct GalleryFilters {
    #[validate(max_length(100))]
    pub album: Option<String>,
}

pub async fn index(Query(filters): Query<GalleryFilters>) -> laravel::Result<Page> {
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
        .order_by(Gallery::is_featured.desc())
        .order_by(Gallery::taken_date.desc())
        .order_by(Gallery::id.desc())
        .get()
        .await?
        .iter()
        .map(Gallery::to_payload)
        .collect();

    head::merge(
        Head::new()
            .title("Galeri Kebersamaan")
            .description("Arsip dokumentasi visual kebersamaan tim KKN bersama masyarakat desa."),
    );

    Ok(inertia::render(
        "Galleries/Index",
        props! {
            galleries,
            albums,
            filters,
        },
    ))
}
