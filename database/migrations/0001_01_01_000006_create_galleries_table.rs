use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("galleries", |table| {
            table.id();
            table.string("caption");
            table.string("image_path");
            table.string("album_name").nullable();
            table.date("taken_date").nullable();
            table.boolean("is_featured").default(false);
            table.timestamps();

            table.index(["album_name", "is_featured"]);
        })
        .await
}
