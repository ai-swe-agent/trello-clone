import { DataTypes, Model } from 'sequelize';
import sequelize from '../../database/config.js';

class Board extends Model {}

Board.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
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
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  position: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 100.0,
    validate: {
      min: 0
    }
  },
  visibility: {
    type: DataTypes.ENUM('private', 'workspace', 'public'),
    allowNull: false,
    defaultValue: 'private'
  },
  is_archived: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  background_color: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: '#0079bf'
  },
  background_image_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'Board',
  tableName: 'boards',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Board;
export { Board };
