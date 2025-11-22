import { NotFoundError } from '@/shared/application/application.error.js';
import type { IUserRepository } from '@/user/domain/user/user.repository.interface.js';
import type { WhoAmIInputDto, WhoAmIOutputDto } from '../dto/whoami.dto.js';

export class WhoAmIUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(email: WhoAmIInputDto): Promise<WhoAmIOutputDto> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new NotFoundError(`User with email ${email} not found`);
    return user.toJSON();
  }
}
