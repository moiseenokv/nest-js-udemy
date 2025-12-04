import { Controller, Post, Body, UsePipes, Get, UseGuards, Put, Param } from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/createUser.dto";
import { LoginUserDto } from "./dto/loginUser.dto";
import { UserProfileResponseInterface, UserResponseInterface } from "./user.types";
import { User } from "./decorators/user.decorator";
import { UserEntity } from "./user.entity";
import { AuthGuard } from "./guards/auth.guard";
import { UpdateUserDto } from "./dto/updateUser.dto";
import { BackendValidationPipe } from "@app/shared/pipes/backendValidation.pipe";

@Controller()
export class UserController {
    constructor(private readonly userService: UserService) { }

    @Post('users')
    @UsePipes(new BackendValidationPipe())
    async createUser(@Body('user') createUserDto: CreateUserDto): Promise<UserResponseInterface> {
        const user = await this.userService.createUser(createUserDto);
        const data = this.userService.buildUserResponse(user);
        return data;
    }

    @Post('users/login')
    @UsePipes(new BackendValidationPipe())
    async loginUser(@Body('user') loginUserDto: LoginUserDto): Promise<UserResponseInterface> {
        const user = await this.userService.loginUser(loginUserDto)
        const data = this.userService.buildUserResponse(user);
        return data;
    }

    @Get('user')
    @UseGuards(AuthGuard)
    async currentUser(
        @User() user: UserEntity
    ): Promise<UserResponseInterface> {
        return this.userService.buildUserResponse(user)
    }


    @Put('user')
    @UseGuards(AuthGuard)
    async updateUser(
        @User('id') userId: UserEntity['id'],
        @Body('user') updateUserDto: UpdateUserDto
    ): Promise<UserResponseInterface> {
        const userUpdate = await this.userService.updateUser(updateUserDto, userId)
        return this.userService.buildUserResponse(userUpdate);
    }
}