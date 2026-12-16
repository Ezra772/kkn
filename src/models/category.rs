use laravel::auth::policy;
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::models::{Activity, User};

#[model]
pub struct Category {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub activities: HasMany<Activity>,
}

pub struct CategoryPolicy;

#[policy]
impl CategoryPolicy {
    pub fn view_any(user: &User) -> bool {
        user.is_admin()
    }

    pub fn create(user: &User) -> bool {
        user.is_admin()
    }

    pub fn update(user: &User, _category: &Category) -> bool {
        user.is_admin()
    }

    pub fn delete(user: &User, _category: &Category) -> bool {
        user.is_admin()
    }
}

#[factory(Category)]
pub struct CategoryFactory;

impl CategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Category> {
        let name = fake.unique().word();
        let slug = name.slug();

        create!(Category { name, slug })
    }
}
