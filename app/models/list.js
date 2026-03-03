import { DataTypes, Model } from 'sequelize';
import sequelize from '../../database/config.js';

class List extends Model {}

List.init({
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
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  position: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 100.0,
    validate: {
      min: 0
    }
  },
  is_archived: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  sequelize,
  modelName: 'List',
  tableName: 'lists',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['board_id', 'name']
    }
  ]
});

export default List;
export { List };
