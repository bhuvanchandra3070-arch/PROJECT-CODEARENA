import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function rotateAdminPassword(): Promise<void> {
  const email = (process.env.ADMIN_SEED_EMAIL ?? 'admin@codearena.dev').trim().toLowerCase();
  const newPassword = process.env.NEW_ADMIN_PASSWORD ?? process.env.ADMIN_SEED_PASSWORD;

  if (!newPassword || newPassword.length < 12) {
    throw new Error(
      'Set NEW_ADMIN_PASSWORD (or ADMIN_SEED_PASSWORD) to a strong password of at least 12 characters.',
    );
  }
  if (newPassword.includes('ChangeMe') || newPassword.includes('replace-with')) {
    throw new Error('Refusing to rotate admin password to a placeholder value.');
  }

  const admin = await prisma.user.findUnique({ where: { email } });
  if (!admin) {
    throw new Error(`Administrator account not found for email: ${email}`);
  }
  if (admin.role !== 'ADMIN') {
    throw new Error(`Account ${email} does not hold the ADMIN role.`);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  // Atomically update password hash and revoke every active refresh token session
  const [revoked] = await prisma.$transaction([
    prisma.refreshToken.updateMany({
      where: { userId: admin.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: admin.id },
      data: { passwordHash },
    }),
  ]);

  console.log(
    `Successfully rotated password for ${email}. Revoked ${revoked.count} active refresh token session(s).`,
  );
}

rotateAdminPassword()
  .catch((err) => {
    console.error('Admin password rotation failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
