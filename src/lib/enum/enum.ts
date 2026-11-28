// Application domain enumerations for strong typing across models and DTOs.

// Supported authentication identity providers.
enum Provider {
    LOCAL,
    GOOGLE,
    FACEBOOK
}

// User profile gender classifications.
enum Gender {
    BOY = "BOY",
    GIRL = "GIRL"
}

// Export application domain enums.
export {
    Provider,
    Gender
};
