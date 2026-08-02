import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles, UserRole } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

 
  @Post()
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);


    const { passwordHash, ...result } = user;
    return {
      message: "User created successfully",
      user: result,
    };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async findAll(@Query("search") search?: string) {
    const users = await this.usersService.findAll(search);
    return users.map((user) => {
      const { passwordHash, ...result } = user;
      return result;
    });
  }

  @Get("profile")
  async getProfile(@CurrentUser("userId") userId: string) {
    const user = await this.usersService.findById(userId);
    const { passwordHash, ...result } = user;
    return result;
  }

  @Get(":id")
  @Roles(UserRole.ADMIN)
  async findOne(@Param("id") id: string) {
    const user = await this.usersService.findById(id);
    const { passwordHash, ...result } = user;
    return result;
  }

  @Patch(":id")
  @Roles(UserRole.ADMIN)
  async update(@Param("id") id: string, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.usersService.update(id, updateUserDto);
    const { passwordHash, ...result } = user;
    return result;
  }

  @Delete(":id")
  @Roles(UserRole.ADMIN)
  async remove(@Param("id") id: string) {
    await this.usersService.remove(id);
    return { message: "User deleted successfully" };
  }
}
