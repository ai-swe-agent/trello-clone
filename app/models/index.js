import sequelize from '../../database/config.js';
import User from './user.js';
import Board from './board.js';
import List from './list.js';
import Card from './card.js';

User.hasMany(Board, { foreignKey: 'user_id', as: 'Boards' });
Board.belongsTo(User, { foreignKey: 'user_id', as: 'User' });

Board.hasMany(List, { foreignKey: 'board_id', as: 'Lists' });
List.belongsTo(Board, { foreignKey: 'board_id', as: 'Board' });

List.hasMany(Card, { foreignKey: 'list_id', as: 'Cards' });
Card.belongsTo(List, { foreignKey: 'list_id', as: 'List' });

User.hasMany(Card, { foreignKey: 'user_id', as: 'Cards' });
Card.belongsTo(User, { foreignKey: 'user_id', as: 'User' });

export { sequelize, User, Board, List, Card };
export default { sequelize, User, Board, List, Card };
