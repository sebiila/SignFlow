import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['UPLOADER', 'SIGNER'], default: 'SIGNER' },
  },
  { timestamps: true }
);

// Remove duplicate index - mongoose automatically creates unique index for unique: true fields
// userSchema.index({ email: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);
export default User;
