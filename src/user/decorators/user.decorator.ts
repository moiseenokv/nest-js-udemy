import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { RequestWithUserType } from "../user.types";

export const User = createParamDecorator((data: any, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<RequestWithUserType>();
    if(!request.user) return null;

    if(data) {
        return request.user[data]
    }
    return request.user
});