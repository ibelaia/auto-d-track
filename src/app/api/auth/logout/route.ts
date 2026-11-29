import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete('auto_d_role');
  response.cookies.delete('auto_d_uid');
  return response;
}