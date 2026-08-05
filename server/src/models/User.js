import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
  handle: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 40, match: /^[a-z0-9._-]+$/ },
  bio: { type: String, default: '', trim: true, maxlength: 280 },
  avatarUrl: { type: String, default: '' },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return { id: this._id.toString(), name: this.name, email: this.email, handle: this.handle, bio: this.bio, avatarUrl: this.avatarUrl, memberSince: this.createdAt };
};

export default mongoose.model('User', userSchema);
