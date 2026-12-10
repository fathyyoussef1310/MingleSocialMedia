import { container } from "tsyringe";
import { UserService } from "../../app/user/service/user.service";
import { UserController } from "../../app/user/controller/user.controller";
import { UserRepository } from "../../app/user/repository/user.repository";
import { FriendRequestRepository } from "../../app/user/repository/friend-RequestRepository";
import { FriendListRepository } from "../../app/user/repository/friendList.repository";
import { BlockListRepository } from "../../app/user/repository/block-list.repo";
import { AuthServices } from "../../app/auth/service/auth.service";
import { AuthController } from "../../app/auth/controller/auth.controller";
import { AuthRepository } from "../../app/auth/repository/auth.repository";
import { OtpRepository } from "../../app/auth/repository/otp.repository";
import { RefreshTokenRepository } from "../../app/auth/repository/refreshToken.repository";
import { TokenService } from "../../app/auth/service/token.service";

import { PostService } from "../../app/posts/post.service";
import { PostController } from "../../app/posts/post.controller";
import { PostRepository } from "../../app/posts/post.repository";

import { CommentsService } from "../../app/comments/services/comments.service";
import { CommentsController } from "../../app/comments/controller/comments.controller";
import { CommentsRepository } from "../../app/comments/repository/comments.repository";
import { Tokens } from "./tokens";
import { cacheProvider } from "../cache/init";
import { s3CloudProvider } from "../cloud/init";
import { mailJetProvider, nodeMailerProvider } from "../email/initEmail";
import { logger } from "../../pkg/logger/logger";
import { firebaseProvider as firebaseProviderInstance } from "../email/initFirebase";

//Services
container.registerSingleton(Tokens.UserService, UserService);
container.registerSingleton(Tokens.AuthService, AuthServices);
container.registerSingleton(Tokens.TokenService, TokenService);
container.registerSingleton(Tokens.TokensSurface, TokenService);
container.registerSingleton(Tokens.PostService, PostService);
container.registerSingleton(Tokens.CommentsService, CommentsService);

////Controllers
container.registerSingleton(Tokens.UserController, UserController);
container.registerSingleton(Tokens.AuthController, AuthController);
container.registerSingleton(Tokens.PostController, PostController);
container.registerSingleton(Tokens.CommentsController, CommentsController);

////Repositories
container.registerSingleton(Tokens.UserRepository, UserRepository);
container.registerSingleton(Tokens.FriendRequestRepository, FriendRequestRepository);
container.registerSingleton(Tokens.FriendListRepository, FriendListRepository);
container.registerSingleton(Tokens.BlockListRepository, BlockListRepository);
container.registerSingleton(Tokens.AuthRepository, AuthRepository);
container.registerSingleton(Tokens.OtpRepository, OtpRepository);
container.registerSingleton(Tokens.RefreshTokenRepository, RefreshTokenRepository);
container.registerSingleton(Tokens.PostRepository, PostRepository);
container.registerSingleton(Tokens.CommentsRepository, CommentsRepository);

/////Providers
container.registerInstance(Tokens.CloudProvider, s3CloudProvider);
container.registerInstance(Tokens.CacheProvider, cacheProvider);
container.registerInstance(Tokens.NodeMailerProvider, nodeMailerProvider);
container.registerInstance(Tokens.MailJetProvider, mailJetProvider);
container.registerInstance(Tokens.Logger, logger);
container.registerInstance(Tokens.FireBaseProvider, firebaseProviderInstance);


export const userService = container.resolve<UserService>(Tokens.UserService);
export const authService = container.resolve<AuthServices>(Tokens.AuthService);
export const tokenService = container.resolve<TokenService>(Tokens.TokenService);
export const postService = container.resolve<PostService>(Tokens.PostService);
export const commentsService = container.resolve<CommentsService>(Tokens.CommentsService);


export const userController = container.resolve<UserController>(Tokens.UserController);
export const authController = container.resolve<AuthController>(Tokens.AuthController);
export const postController = container.resolve<PostController>(Tokens.PostController);
export const commentsController = container.resolve<CommentsController>(Tokens.CommentsController);

export const userRepository = container.resolve<UserRepository>(Tokens.UserRepository);
export const friendRequestRepository = container.resolve<FriendRequestRepository>(Tokens.FriendRequestRepository);
export const friendListRepository = container.resolve<FriendListRepository>(Tokens.FriendListRepository);
export const blockListRepository = container.resolve<BlockListRepository>(Tokens.BlockListRepository);
export const authRepository = container.resolve<AuthRepository>(Tokens.AuthRepository);
export const otpRepository = container.resolve<OtpRepository>(Tokens.OtpRepository);
export const refreshTokenRepository = container.resolve<RefreshTokenRepository>(Tokens.RefreshTokenRepository);
export const postRepository = container.resolve<PostRepository>(Tokens.PostRepository);
export const commentsRepository = container.resolve<CommentsRepository>(Tokens.CommentsRepository);


export const cloudProvider = container.resolve(Tokens.CloudProvider);
export const cacheProviderInstance = container.resolve(Tokens.CacheProvider);
export const nodeMailer = container.resolve(Tokens.NodeMailerProvider);
export const mailJet = container.resolve(Tokens.MailJetProvider);
export const appLogger = container.resolve(Tokens.Logger);
export const firebaseProvider = container.resolve(Tokens.FireBaseProvider)
export default container;
