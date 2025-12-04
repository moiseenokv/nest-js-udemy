import { Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ProfileResponseInterface, ProfileType } from "./profile.types";
import { User } from "@app/user/decorators/user.decorator";
import { ProfileService } from "./profile.service";
import { AuthGuard } from "@app/user/guards/auth.guard";


@Controller('profiles')
export class ProfileController {
    constructor(private readonly profileService: ProfileService) { }
    @Get(':username')
    async getProfile(
        @Param('username') profileUsername: ProfileType['username'],
        @User('id') currentUserId: ProfileType['id']
    ): Promise<ProfileResponseInterface> {
        const profile = await this.profileService.getProfile(currentUserId, profileUsername)
        return this.profileService.buildProfileResponse(profile);
    }

    @Post(':username/follow')
    @UseGuards(AuthGuard)
    async followProfile(
        @Param('username') profileUsername: ProfileType['username'],
        @User('id') currentUserId: ProfileType['id']
    ): Promise<ProfileResponseInterface> {
        const profile = await this.profileService.followProfile(currentUserId, profileUsername)
        return this.profileService.buildProfileResponse(profile);
    }

    @Delete(':username/follow')
    @UseGuards(AuthGuard)
    async unfollowProfile(
        @Param('username') profileUsername: ProfileType['username'],
        @User('id') currentUserId: ProfileType['id']
    ): Promise<ProfileResponseInterface> {
        const profile = await this.profileService.unfollowProfile(currentUserId, profileUsername)
        return this.profileService.buildProfileResponse(profile);
    }
}