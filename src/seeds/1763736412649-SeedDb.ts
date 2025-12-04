import { MigrationInterface, QueryRunner } from "typeorm";

export class SeedDb1763736412649 implements MigrationInterface {
    name = 'SeedDb1763736412649'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `INSERT INTO tags (name) VALUES ('dragons'), ('coffee'), ('nestjs');`
        );

        await queryRunner.query(
            // password is johnny5
            `INSERT INTO users (id, username, email, password) 
            VALUES (1, 'johnny5','johnny5@johnnyx.johnny','$2b$10$d0L8mjLNtDT4lWbyattvFu5z6YCLpqyNncRyi5Jay9M5.wAV7nq4e')
            RETURNING id;`
        );

        await queryRunner.query(
            `INSERT INTO articles (slug, title, description, body, "tagList", "authorId") VALUES 
                ('first-article', 'First Article', 'First article description', 'First article body', 'coffee,dragons', 1), 
                ('second-article', 'Second Article', 'Second article description', 'Second article body', 'coffee,nestjs', 1), 
                ('third-article', 'Third Article', 'Third article description', 'Third article body', 'nestjs,dragons', 1);`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> { }

}
