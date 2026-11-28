import { UserRepository } from "../../user/repository/user.repository";
import {injectable} from "tsyringe";
@injectable()
export class AuthRepository extends UserRepository {}
