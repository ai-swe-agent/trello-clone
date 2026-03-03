import 'dotenv/config';
import { Sequelize } from 'sequelize';

const missingVars = [];

if (!process.env.DATABASE_URL) {
  const altVars = ['DB_HOST', 'DB_NAME', 'DB_USER'];
  const missingAltVars = altVars.filter(v => !process.env[v]);
  if (missingAltVars.length > 0) {
    missingVars.push(...missingAltVars);
  }
}

if (missingVars.length > 0 && !process.env.DATABASE_URL) {
  throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
}

const connectionString = process.env.DATABASE_URL || 
  `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD || ''}@${process.env.DB_HOST}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME}`;

const sequelize = new Sequelize(connectionString, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    min: 2,
    max: 10,
    acquire: 30000,
    idle: 10000
  },
  define: {
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
});

export default sequelize;
export { sequelize };
