import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { User as AuthUser, UserDocument } from '../auth/schema/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from '../auth/roles.decorator';

@Injectable()
export class UsersService {
  constructor(@InjectModel(AuthUser.name) private userModel: Model<UserDocument>) {}

  // ─── CREATE USER (Admin Only) ────────────────────────────────
  async create(createUserDto: CreateUserDto): Promise<any> {
    const existingUser = await this.userModel.findOne({ email: createUserDto.email }).exec();
    if (existingUser) throw new ConflictException('Email already exists');

    const { password, fullName, role, timezone, email } = createUserDto as any;
    const hashed = await bcrypt.hash(password, 12);
    const created = await this.userModel.create({
      email,
      password: hashed,
      full_name: fullName,
      role: role || 'employee',
      timezone: timezone || 'UTC',
    } as any);

    const obj: any = created.toObject();
    obj.passwordHash = obj.password;
    return obj;
  }

  async findAll(search?: string): Promise<any[]> {
    const filter: any = {};
    if (search) {
      filter.$or = [
        { full_name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const docs = await this.userModel.find(filter).sort({ created_at: -1 }).exec();
    return docs.map((d) => {
      const o: any = d.toObject();
      o.passwordHash = o.password;
      o.fullName = o.full_name;
      return o;
    });
  }
  // ─── FIND BY ID ──────────────────────────────────────────────
  async findById(id: string): Promise<any> {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const o: any = (user as any).toObject();
    o.passwordHash = o.password;
    o.fullName = o.full_name;
    return o;
  }

  // ─── FIND BY EMAIL ───────────────────────────────────────────
  async findByEmail(email: string): Promise<any | null> {
    return this.userModel.findOne({ email }).exec() as any;
  }

  // ─── UPDATE USER ─────────────────────────────────────────────
  async update(id: string, updateUserDto: UpdateUserDto): Promise<any> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    if ('password' in updateUserDto && updateUserDto.password) {
      (user as any).password = await bcrypt.hash(updateUserDto.password, 12);
    }
    if (updateUserDto.fullName) (user as any).full_name = updateUserDto.fullName;
    if (updateUserDto.timezone) (user as any).timezone = updateUserDto.timezone;
    if (updateUserDto.role) (user as any).role = updateUserDto.role;
    await (user as any).save();
    const o: any = (user as any).toObject();
    o.passwordHash = o.password;
    o.fullName = o.full_name;
    return o;
  }

  // ─── UPDATE LAST LOGIN ───────────────────────────────────────
  async updateLastLogin(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { last_login: new Date() }).exec();
  }

  // ─── DELETE USER ─────────────────────────────────────────────
  async remove(id: string): Promise<void> {
    await this.userModel.findByIdAndDelete(id).exec();
  }
}
