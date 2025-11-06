import { NextRequest, NextResponse } from 'next/server';
import { type Appointment, type AppointmentInput } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Note: This in-memory store is ephemeral per server instance
const appointments: Record<string, Appointment> = {};

export async function POST(req: NextRequest) {
  const data = (await req.json()) as AppointmentInput;
  const required: (keyof AppointmentInput)[] = [
    'doctorId',
    'doctorName',
    'specialty',
    'slotIso',
    'patientName',
    'patientEmail',
    'symptoms',
  ];

  for (const k of required) {
    if (!data[k] || String(data[k]).trim() === '') {
      return NextResponse.json({ error: `Missing field: ${k}` }, { status: 400 });
    }
  }

  const confirmationId = uuidv4();
  const createdAtIso = new Date().toISOString();
  const appointment: Appointment = { ...data, confirmationId, createdAtIso };
  appointments[confirmationId] = appointment;
  return NextResponse.json(appointment);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const appt = appointments[id];
  if (!appt) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(appt);
}
