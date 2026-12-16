use std::io::Cursor;

use image::ImageFormat;
use image::imageops::FilterType;
use laravel::model::update;
use laravel::queue::{Queueable, job};
use laravel::storage::{self, NotFound};
use serde::{Deserialize, Serialize};

use crate::models::{Activity, Gallery};

const MAX_DIMENSION: u32 = 1600;
const MAX_READ_BYTES: u64 = 32 * 1024 * 1024;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum ImageTarget {
    Gallery(u64),
    ActivityCover(u64),
}

#[derive(Queueable)]
pub struct OptimizeUploadedImage {
    pub target: ImageTarget,
    pub path: String,
}

#[job]
impl OptimizeUploadedImage {
    pub async fn handle(self) -> laravel::Result<()> {
        let disk = storage::disk("public")?;

        let bytes = match disk.get_with_limit(&self.path, MAX_READ_BYTES).await {
            Ok(bytes) => bytes,
            Err(error) if error.is::<NotFound>() => return Ok(()),
            Err(error) => return Err(error),
        };

        let raw = bytes.to_vec();
        let encoded = tokio::task::spawn_blocking(move || transcode_to_webp(&raw))
            .await
            .map_err(|error| laravel::Error::msg(format!("Image task failed: {error}")))?;

        let Some(webp_bytes) = encoded else {
            tracing::warn!(path = %self.path, "Skipping optimization for unsupported image bytes");
            return Ok(());
        };

        let new_path = replace_extension_with_webp(&self.path);
        disk.put(&new_path, webp_bytes).await?;

        match self.target {
            ImageTarget::Gallery(id) => {
                if let Some(mut gallery) = Gallery::find(id).await? {
                    update!(gallery { image_path: &new_path }).await?;
                }
            }
            ImageTarget::ActivityCover(id) => {
                if let Some(mut activity) = Activity::find(id).await? {
                    update!(activity {
                        cover_image: Some(new_path.clone())
                    })
                    .await?;
                }
            }
        }

        if new_path != self.path {
            disk.delete(&self.path).await?;
        }

        Ok(())
    }
}

fn transcode_to_webp(bytes: &[u8]) -> Option<Vec<u8>> {
    let img = image::load_from_memory(bytes).ok()?;
    let resized = if img.width() > MAX_DIMENSION || img.height() > MAX_DIMENSION {
        img.resize(MAX_DIMENSION, MAX_DIMENSION, FilterType::Lanczos3)
    } else {
        img
    };

    let mut out = Cursor::new(Vec::new());
    resized.write_to(&mut out, ImageFormat::WebP).ok()?;

    Some(out.into_inner())
}

fn replace_extension_with_webp(path: &str) -> String {
    match path.rsplit_once('.') {
        Some((stem, _)) => format!("{stem}.webp"),
        None => format!("{path}.webp"),
    }
}
