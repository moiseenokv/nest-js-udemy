import { UserEntity } from "@app/user/user.entity";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { CreateArticleDto } from "./dto/createArticle.dto";
import { ArticleEntity } from "./article.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { DeleteResult, Repository } from "typeorm";
import { ArticleResponseInterface, ArticlesResponseInterface } from "./article.types";
import slugify from "slugify";
import { relative } from "path";
import { FollowEntity } from "@app/profile/follow.entity";

@Injectable()
export class ArticleService {
    constructor(
        @InjectRepository(ArticleEntity)
        private readonly articleRepository: Repository<ArticleEntity>,
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        @InjectRepository(FollowEntity)
        private readonly followRepository: Repository<FollowEntity>
    ) { }

    buildArticleResponse(article: ArticleEntity): ArticleResponseInterface {
        return { article }
    }

    async createArticle(
        currentUser: UserEntity,
        createArticleDto: CreateArticleDto
    ): Promise<ArticleEntity> {

        const article = this.articleRepository.create(createArticleDto);

        if (!article.tagList) article.tagList = [];
        article.author = currentUser;
        article.slug = slugify(article.title, { replacement: '-', lower: true }) + '-' + ((Math.random() * Math.pow(36, 6)) | 0).toString(36)

        const savedArticle = await this.articleRepository.save(article);
        return savedArticle;
    }

    async getSingleArticle(slug: ArticleEntity['slug']): Promise<ArticleEntity> {
        const article = await this.articleRepository.findOne({ where: { slug } });
        return article as ArticleEntity;
    }

    async getAllArticles(currentUserId: UserEntity['id'], query: any): Promise<ArticlesResponseInterface> {
        const queryBuilder = this.articleRepository
            .createQueryBuilder('articles')
            .leftJoinAndSelect('articles.author', 'author')
            .orderBy('articles.createdAt', 'DESC')
            .limit(query.limit ? query.limit : null)
            .offset(query.offset ? query.offset : null);

        if (query.author) {
            const queryUserPart = (currentUserId) ? { id: currentUserId } : { username: query.author }
            const author: UserEntity | null = await this.userRepository.findOne({ where: queryUserPart })
            if (author) {
                queryBuilder.andWhere('articles.authorId = :id', {
                    id: author?.id
                })
            }
        }

        if (query.tag) {
            queryBuilder.andWhere('articles.tagList LIKE :tag', {
                tag: `%${query.tag}%`
            })
        }

        if (query.favorited) {
            const author = await this.userRepository.findOne({ where: { username: query.favorited }, relations: ['favorites'] })
            const articleIds = (author?.favorites ?? []).map((el) => el.id);
            queryBuilder
                .andWhere(articleIds.length ? 'articles.id IN (:...ids)' : '1 = 0', { ids: articleIds });
        }

        let favIds: number[] = [];
        if (currentUserId) {
            const currentUser = await this.userRepository.findOne({ where: { id: currentUserId }, relations: ['favorites'] })
            favIds = currentUser?.favorites.map(({ id }) => id) as number[]
        }

        const articles = await queryBuilder.getMany()
        const articlesWithFavorites = articles.map((article) => {
            const favorited = favIds.includes(article.id);
            console.log(article.id, favorited);
            return { ...article, favorited }
        });


        const articlesCount = await queryBuilder.getCount();


        return {
            articles: articlesWithFavorites,
            articlesCount,
        }
    }

    async findAllFollowedArticles(currentUserId: UserEntity['id'], query: any): Promise<ArticlesResponseInterface> {

        const follows = await this.followRepository.find({ where: { followerId: currentUserId } });

        if (follows.length <= 0) {
            return { articles: [], articlesCount: 0 };
        }

        const followingUserIds = follows.map((follow) => follow.followingId);


        const queryBuilder = this.articleRepository
            .createQueryBuilder('articles')
            .leftJoinAndSelect('articles.author', 'author')
            .where('articles.authorId IN(:...ids)', { ids: followingUserIds })
            .orderBy('articles.createdAt', 'DESC');

        const articlesCount = await queryBuilder.getCount();

        queryBuilder
            .limit(query.limit ? query.limit : null)
            .offset(query.offset ? query.offset : null);

        const articles = await queryBuilder.getMany();

        return { articles, articlesCount };
    }

    async deleteSingleArticle(slug: ArticleEntity['slug'], currentUserId: UserEntity['id']): Promise<DeleteResult> {
        const article = await this.getSingleArticle(slug);

        if (!article) {
            throw new HttpException('Article does not exist', HttpStatus.NOT_FOUND)
        }

        if (article.author.id !== currentUserId) {
            throw new HttpException('You are not an author', HttpStatus.FORBIDDEN)
        }

        return await this.articleRepository.delete({ slug })
    }

    async editSingleArticle(
        slug: ArticleEntity['slug'],
        currentUserId: UserEntity['id'],
        updateArticleDto: CreateArticleDto
    ): Promise<ArticleEntity> {
        const article = await this.getSingleArticle(slug);

        if (!article) {
            throw new HttpException('Article does not exist', HttpStatus.NOT_FOUND)
        }

        if (article.author.id !== currentUserId) {
            throw new HttpException('You are not an author', HttpStatus.FORBIDDEN)
        }

        const savedArticle = await this.articleRepository.save({ ...article, ...updateArticleDto });
        return savedArticle;
    }

    async addArticleToFavorites(currentUserId: UserEntity['id'], slug: ArticleEntity['slug']): Promise<ArticleEntity> {
        const article = await this.getSingleArticle(slug);
        const user = await this.userRepository.findOne({
            where: { id: currentUserId },
            relations: ['favorites']
        })

        const isNotFavorited = user?.favorites
            .findIndex(articleInFavorites => articleInFavorites.id === article.id) === -1

        if (isNotFavorited) {
            user.favorites.push(article);
            article.favouritesCount += 1;
            await this.userRepository.save(user);
            await this.articleRepository.save(article);
        }

        return article;
    }

    async removeArticleFromFavorites(currentUserId: UserEntity['id'], slug: ArticleEntity['slug']): Promise<ArticleEntity> {
        const article = await this.getSingleArticle(slug);
        const user = await this.userRepository.findOne({
            where: { id: currentUserId },
            relations: ['favorites']
        })

        const articleIndex = user?.favorites.findIndex((articleInFavorites) => articleInFavorites.id === article.id) as number

        if (articleIndex >= 0 && user && article) {
            user.favorites.splice(articleIndex, 1);
            article.favouritesCount -= 1;
            await this.userRepository.save(user);
            await this.articleRepository.save(article);
        }

        return article;
    }
}