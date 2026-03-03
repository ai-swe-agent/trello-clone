export async function seed(knex) {
  await knex('cards').del();
  await knex('lists').del();
  await knex('board_members').del();
  await knex('boards').del();
  await knex('users').del();

  const [userId] = await knex('users').insert({
    email: 'test@example.com',
    password: 'hashed_password_placeholder',
    name: 'Test User',
    avatar_url: 'https://example.com/avatars/test-user.png'
  }).returning('id');

  const [collaboratorId] = await knex('users').insert({
    email: 'collaborator@example.com',
    password: 'hashed_password_placeholder',
    name: 'Collaborator User',
    avatar_url: null
  }).returning('id');

  const [board1Id] = await knex('boards').insert({
    user_id: userId.id,
    name: 'Project Alpha',
    description: 'Main project board',
    position: 100.0,
    visibility: 'workspace',
    is_archived: false,
    background_color: '#0079bf'
  }).returning('id');

  await knex('boards').insert({
    user_id: userId.id,
    name: 'Personal Tasks',
    description: 'Personal task tracking',
    position: 200.0,
    visibility: 'private',
    is_archived: false,
    background_color: '#519839'
  });

  await knex('board_members').insert({
    board_id: board1Id.id,
    user_id: collaboratorId.id,
    role: 'member',
    joined_at: knex.fn.now()
  });

  const [todoListId] = await knex('lists').insert({
    board_id: board1Id.id,
    name: 'To Do',
    position: 100.0
  }).returning('id');

  const [inProgressListId] = await knex('lists').insert({
    board_id: board1Id.id,
    name: 'In Progress',
    position: 200.0
  }).returning('id');

  const [doneListId] = await knex('lists').insert({
    board_id: board1Id.id,
    name: 'Done',
    position: 300.0
  }).returning('id');

  await knex('cards').insert([
    {
      list_id: todoListId.id,
      user_id: userId.id,
      title: 'Set up database schema',
      description: 'Create tables for users, boards, lists, and cards',
      position: 100.0
    },
    {
      list_id: todoListId.id,
      user_id: userId.id,
      title: 'Implement API endpoints',
      description: 'Create REST endpoints for CRUD operations',
      position: 200.0
    },
    {
      list_id: inProgressListId.id,
      user_id: userId.id,
      title: 'Write documentation',
      description: 'Document API usage and setup instructions',
      position: 100.0
    },
    {
      list_id: doneListId.id,
      title: 'Initial project setup',
      description: 'Repository initialization complete',
      position: 100.0
    },
    {
      list_id: doneListId.id,
      user_id: userId.id,
      title: 'Design database schema',
      description: 'Completed entity relationship diagram',
      position: 200.0
    }
  ]);
}
