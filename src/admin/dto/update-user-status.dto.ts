import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateUserStatusDto {
  @IsBoolean({ message: 'isBlocked must be true or false' })
  @IsOptional()
  isBlocked?: boolean;

  @IsString()
  @IsOptional()
  reason?: string;
}
