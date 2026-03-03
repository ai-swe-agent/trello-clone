export async function up(knex) {
  await knex.schema.createTable('cards', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('list_id').notNullable()
      .references('id').inTable('lists')
      .onDelete('CASCADE');
    table.uuid('user_id')
      .references('id').inTable('users')
      .onDelete('SET NULL');
    table.string('title', 255).notNullable();
    table.text('description');
    table.decimal('position', 10, 2).defaultTo(100.0).notNullable();
    table.timestamp('due_date');
    table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable();
    table.timestamp('updated_at').defaultTo(knex.fn.now()).notNullable();
    
    table.index(['list_id', 'position']);
    table.index('user_id');
    table.index('due_date');
    table.check('?? >= 0', ['position']);
  });
  
  return knex;
}

export async function down(knex) {
  return knex.schema.dropTableIfExists('cards');
}
