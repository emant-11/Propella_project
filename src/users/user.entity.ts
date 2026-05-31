import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })        // ← changed from required to nullable
   password: string | null;

  @Column({ default: 'user' })
  role: string;

  @Column({ default: false })
  isBlocked: boolean;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: 'pending' })
  kycStatus: string;

  @CreateDateColumn()
  createdAt: Date;

  // ── 4 new OAuth columns ──────────────────────────────────────────
  @Column({ nullable: true })
  provider: string;            // 'auth0' or null for local users

  @Column({ nullable: true })
  providerId: string;          // Auth0 unique user ID

  @Column({ nullable: true })
  displayName: string;         // name from Auth0 profile

  @Column({ nullable: true })
  picture: string;             // profile photo URL from Auth0
}