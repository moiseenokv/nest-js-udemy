import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { UserEntity } from "../user.entity";
import { JwtPayload, verify } from "jsonwebtoken";
import { UserService } from "../user.service";
import { RequestWithUserType, TokenDecodedType } from "../user.types";

@Injectable()
export class AuthMiddleware implements NestMiddleware {
    constructor(private readonly userService: UserService) { }
    async use(req: RequestWithUserType, res: Response, next: NextFunction) {
        if (!req.headers.authorization) {
            req.user = null
            next()
            return
        }
        const token = req.headers.authorization.split(' ').pop() as string

        try {
            const decode = verify(token, process.env.JWT_SECRET as string)
            const { id } = decode as TokenDecodedType;
            const user = await this.userService.findById(id)
            req.user = user;
            next()
        } catch (err) {
            req.user = null
            next()
            // return
        }

    }
}