export async function up(knex) {
  await knex.schema.createTable('board_members', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('board_id').notNullable()
      .references('id').inTable('boards')
      .onDelete('CASCADE');
    table.uuid('user_id').notNullable()
      .references('id').inTable('users')
      .onDelete('CASCADE');
    table.enu('role', ['admin', 'member', 'observer']).defaultTo('member').notNullable();
    table.timestamp('invited_at').defaultTo(knex.fn.now()).notNullable();
    table.timestamp('joined_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable();
    table.timestamp('updated_at').defaultTo(knex.fn.now()).notNullable();
    
    table.unique(['board_id', 'user_id']);
    table.index('board_id');
    table.index('user_id');
    table.index('role');
  });
  
  return knex;
}

export async function down(knex) {
  return knex.schema.dropTableIfExists('board_members');
}
