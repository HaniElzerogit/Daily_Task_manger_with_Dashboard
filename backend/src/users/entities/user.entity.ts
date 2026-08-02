import { UserRole } from '../../common/decorators/roles.decorator';

export class User {
  id = 0;
  email = '';
  passwordHash = '';
  fullName = '';
  timezone = 'UTC';
  role: UserRole = UserRole.USER;
  isActive = true;
  createdAt = new Date();
  lastLogin?: Date;
  createdTasks: any[] = [];
  assignedTasks: any[] = [];
}


