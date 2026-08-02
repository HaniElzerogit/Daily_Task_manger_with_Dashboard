import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User as AuthUser, UserSchema } from '../auth/schema/user.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: AuthUser.name, schema: UserSchema }])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
