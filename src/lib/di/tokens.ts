export const  Tokens = {
    UserService:Symbol("UserService"),
    AuthService: Symbol("AuthService"),
    TokenService: Symbol("TokenService"),
    TokensSurface: Symbol("TokensSurfaces"),
    PostService: Symbol("PostService"),
    CommentsService: Symbol("CommentsService"),

    UserController: Symbol("UserController"),
    AuthController: Symbol("AuthController"),
    PostController: Symbol("PostController"),
    CommentsController: Symbol("CommentsController"),

    UserRepository: Symbol("UserRepository"),
    AuthRepository: Symbol("AuthRepository"),
    OtpRepository: Symbol("OtpRepository"),
    RefreshTokenRepository: Symbol("RefreshTokenRepository"),
    PostRepository: Symbol("PostRepository"),
    CommentsRepository: Symbol("CommentsRepository"),

    CloudProvider: Symbol("CloudProvider"),
    CacheProvider: Symbol("CacheProvider"),
    NodeMailerProvider: Symbol("NodeMailerProvider"),
    MailJetProvider: Symbol("MailJetProvider"),
    FireBaseProvider: Symbol("FireBaseProvider"),
    Logger: Symbol("Logger"),
};