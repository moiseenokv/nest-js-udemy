import { UserType } from "@app/user/user.types";

export type ProfileType = UserType & { following:  boolean }

export interface ProfileResponseInterface {
    profile: Omit<ProfileType, 'id' | 'email'>
}