// src/config/sequelize.config.ts
import { SequelizeModuleOptions } from '@nestjs/sequelize';
import * as dotenv from 'dotenv';
import { PlayerModel } from 'src/modules/players/repositories/sequelize/player.model';
import { UserModel } from 'src/modules/auth/user.model';

dotenv.config();

const sequelizeConfig: SequelizeModuleOptions = {
  dialect: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'test',
  models: [PlayerModel, UserModel],
  autoLoadModels: true,
  synchronize: true, // Dejalo en true como en la Opción A para que no te tire error de tabla users
  logging: false,

  // CORREGIDO: Así es como el driver mysql2 acepta la colación y el charset nativo
  dialectOptions: {
    charset: 'utf8mb4'
  },
  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    timestamps: false
  },
};

export default sequelizeConfig;
