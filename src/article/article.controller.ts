import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards, UsePipes } from "@nestjs/common";
import { ArticleService } from "./article.service";
import { AuthGuard } from "@app/user/guards/auth.guard";
import { User } from "@app/user/decorators/user.decorator";
import { UserEntity } from "@app/user/user.entity";
import { CreateArticleDto } from "./dto/createArticle.dto";
import { ArticleResponseInterface, ArticlesResponseInterface } from "./article.types";
import { ArticleEntity } from "./article.entity";
import { BackendValidationPipe } from "@app/shared/pipes/backendValidation.pipe";

@Controller('articles')
export class ArticleController {
    constructor(private readonly articleService: ArticleService) { }

    @Get()
    async findAll(@User('id') currentUserId: UserEntity['id'], @Query() query: any): Promise<ArticlesResponseInterface> {
        return await this.articleService.getAllArticles(currentUserId, query);
    }

    @Get('feed')
    @UseGuards(AuthGuard)
    async findAllFollowedArticles(@User('id') currentUserId: UserEntity['id'], @Query() query: any): Promise<ArticlesResponseInterface> {
        return await this.articleService.findAllFollowedArticles(currentUserId, query);
    }

    @Post()
    @UsePipes(new BackendValidationPipe())
    @UseGuards(AuthGuard)
    async create(
        @User() currentUser: UserEntity,
        @Body('article') createArticleDto: CreateArticleDto,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.createArticle(currentUser, createArticleDto);
        return this.articleService.buildArticleResponse(article)
    }

    @Get(':slug')
    async getSingleArticle(@Param('slug') slug: ArticleEntity['slug']): Promise<ArticleResponseInterface> {
        const article = await this.articleService.getSingleArticle(slug);
        return this.articleService.buildArticleResponse(article);
    }

    @Delete(':slug')
    @UseGuards(AuthGuard)
    async deleteSingleArticle(
        @User('id') currentUserId: UserEntity['id'],
        @Param('slug') slug: ArticleEntity['slug']
    ): Promise<any> {
        return await this.articleService.deleteSingleArticle(slug, currentUserId)
    }

    @Put(':slug')
    @UsePipes(new BackendValidationPipe())
    @UseGuards(AuthGuard)
    async updateSingleArticle(
        @User('id') currentUserId: UserEntity['id'],
        @Param('slug') slug: ArticleEntity['slug'],
        @Body('article') updateArticleDto: CreateArticleDto,
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.editSingleArticle(slug, currentUserId, updateArticleDto)
        return this.articleService.buildArticleResponse(article)
    }

    @Post(':slug/favorite')
    @UseGuards(AuthGuard)
    async addArticleToFavorite(
        @User('id') currentUserId: UserEntity['id'],
        @Param('slug') slug: ArticleEntity['slug'],
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.addArticleToFavorites(currentUserId, slug)
        return this.articleService.buildArticleResponse(article)
    }

    @Delete(':slug/favorite')
    @UseGuards(AuthGuard)
    async removeArticleFromFavorite(
        @User('id') currentUserId: UserEntity['id'],
        @Param('slug') slug: ArticleEntity['slug'],
    ): Promise<ArticleResponseInterface> {
        const article = await this.articleService.removeArticleFromFavorites(currentUserId, slug)
        return this.articleService.buildArticleResponse(article)
    }
}
