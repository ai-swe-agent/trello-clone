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
