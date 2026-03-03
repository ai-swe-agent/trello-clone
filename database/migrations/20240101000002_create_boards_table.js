export async function up(knex) {
  await knex.schema.createTable('boards', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable()
      .references('id').inTable('users')
      .onDelete('CASCADE');
    table.string('name', 100).notNullable();
    table.text('description');
    table.decimal('position', 10, 2).defaultTo(100.0).notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable();
    table.timestamp('updated_at').defaultTo(knex.fn.now()).notNullable();
    
    table.index(['user_id', 'position']);
    table.check('?? >= 0', ['position']);
  });
  
  return knex;
}

export async function down(knex) {
  return knex.schema.dropTableIfExists('boards');
}
