use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::models::SiteSetting;

pub async fn show() -> laravel::Result<Page> {
    let site_info = SiteSetting::load_site_info().await?;

    head::merge(Head::new().title("Tentang Kami").description(&site_info.about_theme));

    Ok(inertia::render(
        "About",
        props! {
            siteInfo => site_info,
        },
    ))
}
