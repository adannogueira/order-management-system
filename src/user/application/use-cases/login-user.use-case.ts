import { env } from '@shared/config/env.js';
import jwt from 'jsonwebtoken';
import { ValidationError } from '@/shared/application/application.error.js';
import type { IUserRepository } from '@/user/domain/user/user.repository.interface.js';
import type { LoginInputDto, LoginOutputDto } from '../dto/login.dto.js';

export class LoginUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(data: LoginInputDto): Promise<LoginOutputDto> {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) throw new ValidationError('Invalid email or password');

    const isPasswordValid = user.comparePassword(data.password);
    if (!isPasswordValid) throw new ValidationError('Invalid email or password');

    const token = jwt.sign({ userId: user.id, email: user.email }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    return { user: user.toJSON(), token };
  }
}
