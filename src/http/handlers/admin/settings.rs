use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{SiteSetting, SiteSettingPolicy, TeamMember, User};

fn is_safe_media_url(value: &str) -> bool {
    if value.chars().any(char::is_control) {
        return false;
    }

    (value.starts_with('/') && !value.starts_with("//"))
        || value.starts_with("http://")
        || value.starts_with("https://")
}

#[laravel::input]
pub struct TeamMemberInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, max_length(120))]
    pub division: String,
    #[validate(required, max_length(120))]
    pub role: String,
    #[validate(max_length(500))]
    pub photo: Option<String>,
}

#[laravel::input]
#[validate(authorize(SiteSettingPolicy::update))]
pub struct UpdateSettings {
    #[validate(required, max_length(150))]
    pub kkn_name: String,
    #[validate(required, max_length(200))]
    pub village_name: String,
    #[validate(required, max_length(120))]
    pub period: String,
    #[validate(required, max_length(1000))]
    pub hero_description: String,
    #[validate(required, min_value(0), max_value(500))]
    pub work_programs_count: u64,
    #[validate(required, max_length(255))]
    pub about_theme: String,
    #[validate(required, max_length(2000))]
    pub about_vision: String,
    #[validate(required, max_length(4000))]
    pub about_mission: String,
    #[validate(required, max_length(4000))]
    pub about_village_profile: String,
    #[validate(required, max_length(150))]
    pub dpl_name: String,
    #[serde(default)]
    #[validate(max_items(30))]
    pub team_members: Vec<TeamMemberInput>,
}

pub async fn edit(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(SiteSettingPolicy::update, ()).await?;

    let site_info = SiteSetting::load_site_info().await?;

    Ok(inertia::render(
        "Admin/Settings",
        props! {
            siteInfo => site_info,
        },
    ))
}

pub async fn update(Valid(input): Valid<UpdateSettings>) -> laravel::Result<Redirect> {
    for member in &input.team_members {
        if let Some(photo) = member.photo.as_deref().map(str::trim).filter(|p| !p.is_empty())
            && !is_safe_media_url(photo)
        {
            invalid!(team_members => "URL foto anggota harus diawali /, http://, atau https://.");
        }
    }

    let team_members: Vec<TeamMember> = input
        .team_members
        .into_iter()
        .enumerate()
        .map(|(idx, member)| {
            let fallback_photo = format!("/kkn/images/kkn/team-{}.svg", (idx % 6) + 1);
            let photo = member
                .photo
                .as_deref()
                .map(str::trim)
                .filter(|p| !p.is_empty())
                .map(str::to_owned)
                .unwrap_or(fallback_photo);

            TeamMember {
                name: member.name,
                division: member.division,
                role: member.role,
                photo,
            }
        })
        .collect();

    let team_json = serde_json::to_string(&team_members)?;

    SiteSetting::save_pairs(vec![
        ("kkn_name".into(), input.kkn_name),
        ("village_name".into(), input.village_name),
        ("period".into(), input.period),
        ("hero_description".into(), input.hero_description),
        ("work_programs_count".into(), input.work_programs_count.to_string()),
        ("about_theme".into(), input.about_theme),
        ("about_vision".into(), input.about_vision),
        ("about_mission".into(), input.about_mission),
        ("about_village_profile".into(), input.about_village_profile),
        ("dpl_name".into(), input.dpl_name),
        ("team_members".into(), team_json),
    ])
    .await?;

    inertia::flash("toast", "Pengaturan website berhasil disimpan.")?;

    Ok(Redirect::back())
}
