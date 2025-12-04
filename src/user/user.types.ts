import { UserEntity } from "./user.entity";
import { Request } from "express";

export type UserType = Omit<UserEntity, 'hashPassword'>

export type UserTypeResponse = Omit<UserType, 'password'>

export type TokenDecodedType = {
    id: number,
    username: string,
    email: string,
    iat: number,
}

export interface UserProfileResponseInterface {
    profile: UserTypeResponse
}

export interface UserResponseInterface {
    user: UserTypeResponse & { token: string }
}

export type RequestWithUserType = Request & { user?: UserEntity | null }