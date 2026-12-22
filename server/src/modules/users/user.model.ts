import { Schema, model } from 'mongoose';
import { ROLES, USER_STATUSES } from './user.types.js';

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    // select: false means normal queries never load the hash by accident.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true, default: 'user' },
    status: { type: String, enum: USER_STATUSES, required: true, default: 'active' },
  },
  { timestamps: true },
);

export const UserModel = model('User', userSchema);
