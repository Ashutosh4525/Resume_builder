import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      required: true,
      unique: true,
    },
    image: String,

    provider: {
      type: String,
      default: "credentials",
    },

    // Credentials auth (optional when provider is "google").
    passwordHash: {
      type: String,
      default: null,
    },

    // Refresh tokens are stored hashed. Cookie stores the raw token.
    refreshTokens: {
      type: [
        {
          tokenHash: { type: String, required: true },
          createdAt: { type: Date, required: true },
          expiresAt: { type: Date, required: true },
          revokedAt: { type: Date, default: null },
        },
      ],
      default: [],
    },

    passwordResetTokenHash: {
      type: String,
      default: null,
    },
    passwordResetExpiresAt: {
      type: Date,
      default: null,
    },
    passwordResetOtpHash: {
      type: String,
      default: null,
    },
    passwordResetOtpExpiresAt: {
      type: Date,
      default: null,
    },
    passwordResetOtpLastSentAt: {
      type: Date,
      default: null,
    },
    passwordResetOtpAttempts: {
      type: Number,
      default: 0,
    },

    emailVerifiedAt: {
      type: Date,
      default: null,
    },
    emailVerificationTokenHash: {
      type: String,
      default: null,
    },
    emailVerificationExpiresAt: {
      type: Date,
      default: null,
    },
    emailVerificationOtpHash: {
      type: String,
      default: null,
    },
    emailVerificationOtpExpiresAt: {
      type: Date,
      default: null,
    },
    emailVerificationOtpLastSentAt: {
      type: Date,
      default: null,
    },
    emailVerificationOtpAttempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.models.User ||
  mongoose.model("User", userSchema);
