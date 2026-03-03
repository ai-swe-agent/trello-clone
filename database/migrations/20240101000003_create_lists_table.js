export async function up(knex) {
  await knex.schema.createTable('lists', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('board_id').notNullable()
      .references('id').inTable('boards')
      .onDelete('CASCADE');
    table.string('name', 100).notNullable();
    table.decimal('position', 10, 2).defaultTo(100.0).notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable();
    table.timestamp('updated_at').defaultTo(knex.fn.now()).notNullable();
    
    table.unique(['board_id', 'name']);
    table.index(['board_id', 'position']);
    table.check('?? >= 0', ['position']);
  });
  
  return knex;
}

export async function down(knex) {
  return knex.schema.dropTableIfExists('lists');
}
