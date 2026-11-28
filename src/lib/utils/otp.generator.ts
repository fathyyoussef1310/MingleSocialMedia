// Generates random 6-digit numeric OTP codes for verification.

// Returns a random 6-digit numeric verification code string.
export const generateOtpEmail = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export default generateOtpEmail;
