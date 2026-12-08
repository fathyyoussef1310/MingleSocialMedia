import { injectable } from "tsyringe";
import { IFriendList } from "../../../lib/interface/IFriendList";
import { AbstractRepository } from "../../abstract";
import { FriendListModel } from "../model/friendList";

@injectable()
export class FriendListRepository extends AbstractRepository<IFriendList> {
    constructor() {
        super(FriendListModel);
    }

    async areFriends(userId: string, friendId: string): Promise<boolean> {
        const match = await FriendListModel.exists({ userId, friendIds: friendId });
        return Boolean(match);
    }

    async addFriend(userId: string, friendId: string) {
        return FriendListModel.findOneAndUpdate(
            { userId },
            { $addToSet: { friendIds: friendId } },
            { upsert: true, new: true }
        );
    }
}