import { DataSourceOptions, DataSource } from "typeorm";

export const config: DataSourceOptions = {
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'localhost',
    port: Number(process.env.DATABASE_PORT) || 5432,
    username: process.env.DATABASE_USERNAME || 'mediumclone',
    password: process.env.DATABASE_PASSWORD || '123',
    database: process.env.DATABASE_NAME || 'mediumclone',
    entities: ['src/**/*.entity{.ts,.js}'],
    migrations: ['src/migrations/**/*{.ts,.js}'],
    // entities: [__dirname + '/**/**/*.entity{.ts,.js}'],
    synchronize: false,
    // migrations: [__dirname + '/src/migrations/**/*{.ts,.js}'],
}

export const AppDataSource = new DataSource(config);