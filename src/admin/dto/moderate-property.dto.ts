import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum PropertyModerationStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
}

export class ModeratePropertyDto {
  @IsEnum(PropertyModerationStatus, {
    message: 'Status must be: approved, rejected, pending, or suspended',
  })
  status: PropertyModerationStatus;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  adminNotes?: string;
}
