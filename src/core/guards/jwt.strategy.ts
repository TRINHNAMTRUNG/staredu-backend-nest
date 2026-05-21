import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { Model } from 'mongoose';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../../common/types/jwt-payload.type';
import { AuthUser, AuthUserDocument } from '../auth/auth-user.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectModel(AuthUser.name) private readonly userModel: Model<AuthUserDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('AT_SECRET') as string,
      passReqToCallback: true,
    });
  }

  async validate(request: Express.Request, payload: JwtPayload): Promise<JwtPayload> {
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(request as unknown as Request);
    const user = await this.userModel
      .findById(payload.id)
      .select('active_session_token isActive isVerified')
      .lean();

    if (!user) {
      throw new UnauthorizedException('Tài khoản không tồn tại');
    }

    if (user.active_session_token && user.active_session_token !== token) {
      throw new UnauthorizedException('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Tài khoản đã bị đình chỉ');
    }

    if (!user.isVerified) {
      throw new UnauthorizedException('Tài khoản chưa được xác thực');
    }

    return { id: payload.id, role: payload.role };
  }
}
