import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { sign } from 'jsonwebtoken';
import { compare } from 'bcrypt';
import { UserProfileResponseInterface, UserResponseInterface, UserTypeResponse } from "./user.types";
import { LoginUserDto } from "./dto/loginUser.dto";
import { CreateUserDto } from "./dto/createUser.dto";
import { UserEntity } from "./user.entity";
import { UpdateUserDto } from "./dto/updateUser.dto";


@Injectable()
export class UserService {
    constructor(@InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>) { }

    generateJwt(user: UserTypeResponse): string {
        return sign({
            id: user.id,
            username: user.username,
            email: user.email
        }, process.env.JWT_SECRET || 'hopelessjwtauth');
    }

    buildUserResponse(user: UserTypeResponse): UserResponseInterface {
        return {
            user: {
                ...user,
                token: this.generateJwt(user)
            }
        }
    }

    buildProfileResponse(user: UserTypeResponse): UserProfileResponseInterface {
        return { profile: user }
    }

    async findById(id: number): Promise<UserEntity | null> {
        const userData = await this.userRepository.findOne({
            where: { id },
            select: ['id', 'username', 'email', 'bio', 'image']
        });
        return userData
    }

    async createUser(createUserDto: CreateUserDto): Promise<UserTypeResponse> | never {
        const errorResponse = { errors: {}};

        const userByEmail = await this.userRepository.findOne({
            where: {
                email: createUserDto.email
            }
        })

        const userByUsername = await this.userRepository.findOne({
            where: {
                username: createUserDto.username
            }
        })

        if(userByEmail) {
            errorResponse.errors['email'] = 'Email or username are taken'
        }

        if (userByEmail || userByUsername) {
            throw new HttpException(errorResponse, HttpStatus.UNPROCESSABLE_ENTITY)
        }
        const user = this.userRepository.create(createUserDto)
        const savedUser = await this.userRepository.save(user);
        const { password, ...restUser } = savedUser
        return restUser;
    }

    async loginUser(loginUserDto: LoginUserDto): Promise<UserTypeResponse> | never {
        const user = await this.userRepository.findOne({
            where: {
                email: loginUserDto.email
            },
            select: ['id', 'username', 'email', 'bio', 'image', 'password'],
        },)

        if (!user) {
            throw new HttpException('Credintials are not valid', HttpStatus.UNPROCESSABLE_ENTITY)
        }

        const isPasswordCorrect = await compare(loginUserDto.password, user.password)

        if (!isPasswordCorrect) {
            throw new HttpException('Password is not valid', HttpStatus.UNPROCESSABLE_ENTITY)
        }

        const { password, ...restUser } = user;

        return restUser;
    }

    async updateUser(updateUserDto: UpdateUserDto, userId: UserEntity['id']): Promise<UserTypeResponse> | never {
         const currentUserData = await this.userRepository.findOne({
            where: {
                id: userId
            }
        });

        const savedUser = await this.userRepository.save({ ...currentUserData, ...updateUserDto });
        const { password, ...restUser } = savedUser
        return restUser
    }

    async getProfileByUsername(username: UserEntity['username']): Promise<UserTypeResponse> {
        const user: UserEntity | null = await this.userRepository.findOne({ where: { username }})

        if (!user) {
            throw new HttpException('User does not exist', HttpStatus.UNPROCESSABLE_ENTITY)
        }
        const { password, ...restUser } = user;
        return restUser
    }
}