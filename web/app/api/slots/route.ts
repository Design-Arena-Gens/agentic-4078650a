import { NextRequest, NextResponse } from 'next/server';
import { generateSlots } from '@/lib/data';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const doctorId = searchParams.get('doctorId');
  if (!doctorId) return NextResponse.json({ error: 'doctorId required' }, { status: 400 });
  const slots = generateSlots(doctorId);
  return NextResponse.json(slots);
}
