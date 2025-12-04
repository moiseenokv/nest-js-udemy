import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Observable } from "rxjs";
import { RequestWithUserType } from "../user.types";

@Injectable()
export class AuthGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean  {
        const request = context.switchToHttp().getRequest<RequestWithUserType>();

        if(request.user) {
            return true
        }

        throw new HttpException('Not Authorized', HttpStatus.UNAUTHORIZED)
    }
}