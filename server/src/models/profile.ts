import mongoose, { Schema, Document } from 'mongoose';

// One document: the pictures uploaded from the admin dashboard
export interface ProfileDocument extends Document {
  avatar?: string;
  banner?: string;
}

const ProfileSchema = new Schema<ProfileDocument>({
  avatar: { type: String },
  banner: { type: String },
});

export default mongoose.model<ProfileDocument>('Profile', ProfileSchema);
