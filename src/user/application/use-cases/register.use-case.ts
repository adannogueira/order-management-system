import { ConflictError } from '@/shared/application/application.error.js';
import { User } from '@/user/domain/user/user.entity.js';
import type { IUserRepository } from '@/user/domain/user/user.repository.interface.js';
import type { RegisterInputDto, RegisterOutputDto } from '../dto/register.dto.js';

export class RegisterUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(data: RegisterInputDto): Promise<RegisterOutputDto> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('Email already in use');
    }
    const user = User.create(data.email, data.password);
    const createdUser = await this.userRepository.save(user);
    return createdUser.toJSON();
  }
}
