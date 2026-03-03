import { DataTypes, Model } from 'sequelize';
import sequelize from '../../database/config.js';

class BoardMember extends Model {}

BoardMember.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  board_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'boards',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  role: {
    type: DataTypes.ENUM('admin', 'member', 'observer'),
    allowNull: false,
    defaultValue: 'member',
    validate: {
      isIn: [['admin', 'member', 'observer']]
    }
  },
  invited_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  joined_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'BoardMember',
  tableName: 'board_members',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['board_id', 'user_id']
    }
  ]
});

export default BoardMember;
export { BoardMember };
