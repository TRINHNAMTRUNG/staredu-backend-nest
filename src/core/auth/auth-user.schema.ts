import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { UserRole } from '../../common/types/user-role.enum';

export type AuthUserDocument = HydratedDocument<AuthUser>;

@Schema({ collection: 'users', timestamps: true })
export class AuthUser {
  @Prop({ type: String, enum: Object.values(UserRole), required: true })
  role: UserRole;

  @Prop({ type: String, default: null })
  active_session_token: string | null;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isVerified: boolean;

  @Prop({ type: Boolean, default: false })
  is_deleted: boolean;
}

export const AuthUserSchema = SchemaFactory.createForClass(AuthUser);
