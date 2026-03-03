import sequelize from '../../database/config.js';
import User from './user.js';
import Board from './board.js';
import List from './list.js';
import Card from './card.js';
import BoardMember from './board-member.js';

User.hasMany(Board, { foreignKey: 'user_id', as: 'OwnedBoards' });
Board.belongsTo(User, { foreignKey: 'user_id', as: 'Owner' });

Board.hasMany(List, { foreignKey: 'board_id', as: 'Lists' });
List.belongsTo(Board, { foreignKey: 'board_id', as: 'Board' });

List.hasMany(Card, { foreignKey: 'list_id', as: 'Cards' });
Card.belongsTo(List, { foreignKey: 'list_id', as: 'List' });

User.hasMany(Card, { foreignKey: 'user_id', as: 'AssignedCards' });
Card.belongsTo(User, { foreignKey: 'user_id', as: 'Assignee' });

Board.hasMany(BoardMember, { foreignKey: 'board_id', as: 'Members' });
BoardMember.belongsTo(Board, { foreignKey: 'board_id', as: 'Board' });

User.hasMany(BoardMember, { foreignKey: 'user_id', as: 'BoardMemberships' });
BoardMember.belongsTo(User, { foreignKey: 'user_id', as: 'User' });

Board.belongsToMany(User, { 
  through: BoardMember, 
  foreignKey: 'board_id', 
  otherKey: 'user_id', 
  as: 'Collaborators' 
});
User.belongsToMany(Board, { 
  through: BoardMember, 
  foreignKey: 'user_id', 
  otherKey: 'board_id', 
  as: 'SharedBoards' 
});

export { sequelize, User, Board, List, Card, BoardMember };
export default { sequelize, User, Board, List, Card, BoardMember };
