import { injectable } from "tsyringe";
import { IFriendRequest } from "../../../lib/interface/IFriendRequest";
import { AbstractRepository } from "../../abstract";
import { FriendRequestModel } from "../model/request";

@injectable()
export class FriendRequestRepository extends AbstractRepository<IFriendRequest> {
    constructor() {
        super(FriendRequestModel);
    }

    async findBetweenUsers(userA: string, userB: string) {
        return FriendRequestModel.findOne({
            $or: [
                { senderId: userA, receiverId: userB },
                { senderId: userB, receiverId: userA },
            ],
        });
    }

    async findById(requestId: string) {
        return FriendRequestModel.findById(requestId);
    }

    async createRequest(senderId: string, receiverId: string) {
        return FriendRequestModel.create({ senderId, receiverId });
    }

    async deleteById(requestId: string) {
        return FriendRequestModel.findByIdAndDelete(requestId);
    }
}