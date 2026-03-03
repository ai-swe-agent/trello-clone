export async function up(knex) {
  return knex.schema.alterTable('cards', (table) => {
    table.boolean('is_archived').defaultTo(false).notNullable();
    table.string('cover_image_url', 500).nullable();
    
    table.index('is_archived');
  });
}

export async function down(knex) {
  return knex.schema.alterTable('cards', (table) => {
    table.dropColumn('is_archived');
    table.dropColumn('cover_image_url');
  });
}
