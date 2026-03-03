import { DataTypes, Model } from 'sequelize';
import sequelize from '../../database/config.js';

class Card extends Model {}

Card.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  list_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'lists',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'SET NULL'
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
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
  due_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  is_archived: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  cover_image_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'Card',
  tableName: 'cards',
  underscored: true,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Card;
export { Card };
