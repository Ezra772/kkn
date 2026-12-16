use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("activities", |table| {
            table.id();
            table.foreign_id("category_id").constrained().restrict_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("title");
            table.string("slug").unique();
            table.text("excerpt");
            table.long_text("content");
            table.string("cover_image").nullable();
            table.date("event_date");
            table.string("status").default("draft");
            table.timestamps();

            table.index(["status", "event_date"]);
        })
        .await
}
