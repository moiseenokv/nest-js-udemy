import { UserEntity } from "@app/user/user.entity";
import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProfileResponseInterface, ProfileType } from "./profile.types";
import { FollowEntity } from "./follow.entity";


@Injectable()
export class ProfileService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        @InjectRepository(FollowEntity)
        private readonly followRepository: Repository<FollowEntity>,
    ) { }

    buildProfileResponse(profile: ProfileType): ProfileResponseInterface {
        const { id, email, ...restProfile } = profile
        return { profile: restProfile }
    }

    async getProfile(currentUserId: ProfileType['id'], profileUsername: ProfileType['username']): Promise<ProfileType> {
        const user = await this.userRepository.findOne({ where: { username: profileUsername } });

        if (!user) {
            throw new HttpException('Profile does not exist', HttpStatus.NOT_FOUND)
        }

        if(!currentUserId) {
             return { ...user, following: false }
        }

        const follow = await this.followRepository.findOne({
            where: {
                followerId: currentUserId, 
                followingId: user.id
            }
        })

        return { ...user, following: follow ? true : false }
    }

    async followProfile(currentUserId: ProfileType['id'], profileUsername: ProfileType['username']): Promise<ProfileType> {
        const user = await this.userRepository.findOne({ where: { username: profileUsername } });

        if (!user) {
            throw new HttpException('Profile does not exist', HttpStatus.NOT_FOUND)
        }

        if (currentUserId === user.id) {
            throw new HttpException('Follower and following cant be equal', HttpStatus.BAD_REQUEST)
        }

        const follow = await this.followRepository.findOne({
            where: {
                followerId: currentUserId, 
                followingId: user.id
            }
        })

        if (!follow) {
            const followToCreate = new FollowEntity();
            followToCreate.followerId = currentUserId;
            followToCreate.followingId = user.id;
            await this.followRepository.save(followToCreate);
        }

        return { ...user, following: true }
    }

    async unfollowProfile(currentUserId: ProfileType['id'], profileUsername: ProfileType['username']): Promise<ProfileType> {
        const user = await this.userRepository.findOne({ where: { username: profileUsername } });

        if (!user) {
            throw new HttpException('Profile does not exist', HttpStatus.NOT_FOUND)
        }

        if (currentUserId === user.id) {
            throw new HttpException('Follower and following cant be equal', HttpStatus.BAD_REQUEST)
        }

        await this.followRepository.delete({ followerId: currentUserId, followingId: user.id })

        return { ...user, following: false }
    }


}