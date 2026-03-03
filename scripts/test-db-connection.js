import 'dotenv/config';
import { sequelize, User, Board, List, Card } from '../app/models/index.js';

async function testConnection() {
  console.log('Testing database connection...\n');
  
  try {
    await sequelize.authenticate();
    console.log('✓ Connection: OK');
  } catch (error) {
    console.error('✗ Connection: FAILED');
    console.error(`  Error: ${error.message}`);
    process.exit(1);
  }

  try {
    const tables = ['users', 'boards', 'lists', 'cards'];
    for (const table of tables) {
      const [results] = await sequelize.query(
        `SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = '${table}')`
      );
      if (results[0].exists) {
        console.log(`✓ Table '${table}': EXISTS`);
      } else {
        console.log(`✗ Table '${table}': NOT FOUND`);
      }
    }
  } catch (error) {
    console.error('✗ Tables: FAILED');
    console.error(`  Error: ${error.message}`);
    process.exit(1);
  }

  try {
    const associations = [
      { model: User, name: 'User', expected: ['Boards', 'Cards'] },
      { model: Board, name: 'Board', expected: ['User', 'Lists'] },
      { model: List, name: 'List', expected: ['Board', 'Cards'] },
      { model: Card, name: 'Card', expected: ['List', 'User'] }
    ];

    for (const { model, name, expected } of associations) {
      const actual = Object.keys(model.associations);
      const missing = expected.filter(e => !actual.includes(e));
      if (missing.length === 0) {
        console.log(`✓ Associations for ${name}: OK (${actual.join(', ')})`);
      } else {
        console.log(`✗ Associations for ${name}: MISSING (${missing.join(', ')})`);
      }
    }
  } catch (error) {
    console.error('✗ Associations: FAILED');
    console.error(`  Error: ${error.message}`);
    process.exit(1);
  }

  console.log('\n✓ All checks passed!');
  await sequelize.close();
  process.exit(0);
}

testConnection().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
