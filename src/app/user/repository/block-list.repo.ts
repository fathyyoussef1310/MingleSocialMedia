import { injectable } from "tsyringe";
import { IBlockList } from "../../../lib/interface/blocList";
import { AbstractRepository } from "../../abstract";
import { BlockListModel } from "../model/blockList";

@injectable()
export class BlockListRepository extends AbstractRepository<IBlockList> {
    constructor() {
        super(BlockListModel);
    }

    async isBlockedBetween(userA: string, userB: string): Promise<boolean> {
        const match = await BlockListModel.exists({
            $or: [
                { userId: userA, blockedUserIds: userB },
                { userId: userB, blockedUserIds: userA },
            ],
        });
        return Boolean(match);
    }
}
