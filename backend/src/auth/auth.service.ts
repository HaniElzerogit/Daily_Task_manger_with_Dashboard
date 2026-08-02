import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { User, UserDocument } from "./schema/user.schema";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

    async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    
    const user = await this.userModel.findOne({ email }).exec();

     if (!user) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Incorrect password');
    }

    const payload = { sub: user._id, email: user.email, role: user.role };
    
    return {
      access_token: await this.jwtService.signAsync(payload),
      token_type: "Bearer",
      expires_in: 86400,
      user: {
        id: user._id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    };
  }



  async register(signUpData: any) {
    const { email, password } = signUpData;
    const exists = await this.userModel.findOne({ email }).exec();
    if (exists) throw new ConflictException("Email already exists");

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new this.userModel({ ...signUpData, password: hashedPassword });
    return newUser.save();
  }
}
