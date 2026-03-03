export async function up(knex) {
  return knex.schema.alterTable('boards', (table) => {
    table.enu('visibility', ['private', 'workspace', 'public']).defaultTo('private').notNullable();
    table.boolean('is_archived').defaultTo(false).notNullable();
    table.string('background_color', 50).defaultTo('#0079bf');
    table.string('background_image_url', 500).nullable();
    
    table.index('is_archived');
    table.index('visibility');
  });
}

export async function down(knex) {
  return knex.schema.alterTable('boards', (table) => {
    table.dropColumn('visibility');
    table.dropColumn('is_archived');
    table.dropColumn('background_color');
    table.dropColumn('background_image_url');
  });
}
