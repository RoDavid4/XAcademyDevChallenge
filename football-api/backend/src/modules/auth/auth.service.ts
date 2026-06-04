import { Injectable, OnModuleInit, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import { UserModel } from './user.model';
import * as bcrypt from 'bcrypt';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(UserModel)
    private readonly userModel: typeof UserModel,
    private jwtService: JwtService
  ) {}

  async onModuleInit() {
    const admin = await this.userModel.findOne({ where: { username: 'admin' } });
    if (!admin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await this.userModel.create({
        username: 'admin',
        password: hashedPassword,
        role: 'ADMIN'
      } as any);
      console.log('Admin user seeded');
    }
  }

  async register(authDto: AuthDto) {
    const { username, password } = authDto;
    
    const existing = await this.userModel.findOne({ where: { username } });
    if (existing) {
      throw new ConflictException('Username already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await this.userModel.create({
      username,
      password: hashedPassword,
      role: 'USER'
    } as any);

    return { message: 'User registered successfully' };
  }

  async login(authDto: AuthDto) {
    const { username, password } = authDto;
    const user = await this.userModel.findOne({ where: { username } });
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { username: user.username, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      role: user.role,
      username: user.username
    };
  }
}
