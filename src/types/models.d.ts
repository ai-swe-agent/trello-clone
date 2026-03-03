declare module '../../app/models/user.js' {
  import { Model, ModelStatic, FindOptions, CreateOptions } from 'sequelize';
  
  interface UserAttributes {
    id: string;
    email: string;
    password: string;
    name: string;
    created_at?: Date;
    updated_at?: Date;
  }

  interface UserCreationAttributes {
    email: string;
    password: string;
    name: string;
  }

  interface User extends Model<UserAttributes, UserCreationAttributes>, UserAttributes {
    id: string;
    email: string;
    password: string;
    name: string;
  }

  interface UserStatic extends ModelStatic<User> {
    findOne(options: FindOptions): Promise<User | null>;
    findByPk(identifier: string): Promise<User | null>;
    create(values: UserCreationAttributes, options?: CreateOptions): Promise<User>;
  }

  const User: UserStatic;
  export default User;
  export { User };
}

declare module '../../database/config.js' {
  import { Sequelize } from 'sequelize';
  const sequelize: Sequelize;
  export default sequelize;
  export { sequelize };
}
