import { DataSourceOptions, DataSource } from "typeorm";
import { config } from './ormconfig';

const ormseedconfig: DataSourceOptions = {
    ...config,
    migrations: [__dirname + '/src/seeds/*{.ts,.js}'],
    migrationsTableName: 'seeds',
}

export default ormseedconfig

export const SeedDataSource = new DataSource(ormseedconfig);