export async function up(knex) {
  return knex.schema.alterTable('lists', (table) => {
    table.boolean('is_archived').defaultTo(false).notNullable();
    
    table.index('is_archived');
  });
}

export async function down(knex) {
  return knex.schema.alterTable('lists', (table) => {
    table.dropColumn('is_archived');
  });
}
