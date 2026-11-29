import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

function hashPassword(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

const DEFAULT_INTERNAL_USERS = [
  { username: 'owner@autodtrack.id', passwordRaw: 'password123', peran: 'OWNER' },
  { username: 'admin@autodtrack.id', passwordRaw: 'password123', peran: 'ADMIN' },
  { username: 'teknisi@autodtrack.id', passwordRaw: 'password123', peran: 'TEKNISI' },
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '').trim();
    const requestedRole = String(body.role || '').trim().toUpperCase();

    if (!username || !password) {
      return NextResponse.json(
        { message: 'Email/username dan kata sandi wajib diisi.' },
        { status: 400 }
      );
    }

    const totalUsers = await prisma.penggunaInternal.count();
    if (totalUsers === 0) {
      await prisma.penggunaInternal.createMany({
        data: DEFAULT_INTERNAL_USERS.map((u) => ({
          username: u.username,
          passwordHash: hashPassword(u.passwordRaw),
          peran: u.peran,
        })),
        skipDuplicates: true,
      });
    }

    const user = await prisma.penggunaInternal.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json(
        { message: 'Akun staf tidak ditemukan di database.' },
        { status: 401 }
      );
    }

    const inputHash = hashPassword(password);
    const isPasswordValid =
      user.passwordHash === inputHash || user.passwordHash === password;

    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'Kata sandi yang Anda masukkan salah.' },
        { status: 401 }
      );
    }

    if (requestedRole && user.peran.toUpperCase() !== requestedRole) {
      return NextResponse.json(
        {
          message: `Akun ini terdaftar sebagai ${user.peran}, bukan ${requestedRole}.`,
        },
        { status: 403 }
      );
    }

    const normalizedRole = user.peran.toUpperCase();
    const redirectMap: Record<string, string> = {
      OWNER: '/owner',
      ADMIN: '/admin',
      TEKNISI: '/teknisi',
    };

    const response = NextResponse.json({
      success: true,
      user: {
        idPengguna: user.idPengguna,
        username: user.username,
        peran: normalizedRole,
      },
      redirectTo: redirectMap[normalizedRole] || '/owner',
    });

    response.cookies.set('auto_d_role', normalizedRole, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    response.cookies.set('auto_d_uid', user.idPengguna, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error('Login API Error:', error);
    return NextResponse.json(
      { message: 'Gagal terhubung ke server database. Periksa koneksi Neon PostgreSQL.' },
      { status: 500 }
    );
  }
}