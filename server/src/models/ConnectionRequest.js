import mongoose from 'mongoose';

const connectionRequestSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
}, { timestamps: true });

connectionRequestSchema.index({ from: 1, to: 1, status: 1 });
connectionRequestSchema.methods.toPublicJSON = function toPublicJSON() {
  return { id: this._id.toString(), from: this.from?.toPublicJSON?.() || this.from, to: this.to?.toPublicJSON?.() || this.to, status: this.status, createdAt: this.createdAt };
};

export default mongoose.model('ConnectionRequest', connectionRequestSchema);
