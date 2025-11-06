"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getDoctors, getSlots, submitAppointment } from '@/lib/clientApi';
import type { Doctor, Slot, AppointmentInput } from '@/lib/types';
import clsx from 'clsx';

export default function Page() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialty, setSpecialty] = useState<string>('');
  const [doctorId, setDoctorId] = useState<string>('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [messages, setMessages] = useState<{ id: string; role: 'assistant' | 'user'; text: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    (async () => {
      const ds = await getDoctors();
      setDoctors(ds);
      pushAssistant("Hi! I?m your MedAI assistant. Let?s get you booked. Which specialty do you need?");
    })();
  }, []);

  const specialties = useMemo(() => Array.from(new Set(doctors.map(d => d.specialty))), [doctors]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function pushAssistant(text: string) {
    setMessages(m => [...m, { id: uuidv4(), role: 'assistant', text }]);
  }
  function pushUser(text: string) {
    setMessages(m => [...m, { id: uuidv4(), role: 'user', text }]);
  }

  const filteredDoctors = useMemo(() => (
    specialty ? doctors.filter(d => d.specialty === specialty) : []
  ), [doctors, specialty]);

  useEffect(() => {
    if (specialty) {
      pushUser(specialty);
      pushAssistant('Great choice. Pick a doctor:');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialty]);

  useEffect(() => {
    if (!doctorId) return;
    const doc = doctors.find(d => d.id === doctorId);
    pushUser(doc ? doc.name : '');
    setLoading(true);
    (async () => {
      const s = await getSlots(doctorId);
      setSlots(s);
      setLoading(false);
      pushAssistant('Here are the next available times. Choose one:');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  useEffect(() => {
    if (!selectedSlot) return;
    const label = new Date(selectedSlot).toLocaleString();
    pushUser(label);
    pushAssistant('Got it. What?s your full name?');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlot]);

  function onSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    pushUser(trimmed);

    if (!specialty) {
      const match = specialties.find(s => s.toLowerCase().includes(trimmed.toLowerCase()));
      if (match) {
        setSpecialty(match);
      } else {
        pushAssistant('Please select a specialty below.');
      }
      return;
    }

    if (!doctorId) {
      const doc = filteredDoctors.find(d => d.name.toLowerCase().includes(trimmed.toLowerCase()));
      if (doc) {
        setDoctorId(doc.id);
      } else {
        pushAssistant('Please pick a doctor from the list.');
      }
      return;
    }

    if (!selectedSlot) {
      const s = slots.find(s => new Date(s.iso).toLocaleString().toLowerCase().includes(trimmed.toLowerCase()));
      if (s) {
        setSelectedSlot(s.iso);
      } else {
        pushAssistant('Please tap one of the available times.');
      }
      return;
    }

    if (!name) {
      setName(trimmed);
      pushAssistant('Thanks. What email should we use for confirmation?');
      return;
    }

    if (!email) {
      setEmail(trimmed);
      pushAssistant('Briefly describe your symptoms:');
      return;
    }

    if (!symptoms) {
      setSymptoms(trimmed);
      finalize();
      return;
    }
  }

  async function finalize() {
    const doc = doctors.find(d => d.id === doctorId)!;
    const input: AppointmentInput = {
      doctorId,
      doctorName: doc.name,
      specialty: doc.specialty,
      slotIso: selectedSlot,
      patientName: name,
      patientEmail: email,
      symptoms,
    };
    setLoading(true);
    const res = await submitAppointment(input);
    setLoading(false);
    pushAssistant(`All set! Confirmation: ${res.confirmationId}. We emailed ${email}.`);
    try {
      const existing = JSON.parse(localStorage.getItem('medai_appointments') || '[]');
      existing.push(res);
      localStorage.setItem('medai_appointments', JSON.stringify(existing));
    } catch {}
  }

  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="grid gap-6 md:grid-cols-[1fr,360px]">
      <div className="card">
        <div className="mb-4 text-lg font-semibold">Book an appointment</div>
        <div className="h-[420px] overflow-y-auto rounded-md border bg-gray-50 p-3">
          <div className="space-y-3">
            {messages.map(m => (
              <div key={m.id} className={clsx('flex', m.role === 'assistant' ? 'justify-start' : 'justify-end')}>
                <div className={clsx('max-w-[75%] rounded-lg px-3 py-2 text-sm shadow', m.role === 'assistant' ? 'bg-white' : 'bg-brand-600 text-white')}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        </div>

        <div className="mt-4 grid gap-3">
          {!specialty && (
            <div className="flex flex-wrap gap-2">
              {specialties.map(s => (
                <button key={s} className="btn" onClick={() => setSpecialty(s)}>{s}</button>
              ))}
            </div>
          )}

          {specialty && !doctorId && (
            <div className="flex flex-wrap gap-2">
              {filteredDoctors.map(d => (
                <button key={d.id} className="btn" onClick={() => setDoctorId(d.id)}>{d.name}</button>
              ))}
            </div>
          )}

          {doctorId && !selectedSlot && (
            <div className="flex flex-wrap gap-2">
              {loading && <div className="text-sm text-gray-500">Loading times?</div>}
              {!loading && slots.map(s => (
                <button key={s.iso} className="btn" onClick={() => setSelectedSlot(s.iso)}>
                  {new Date(s.iso).toLocaleString()}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { onSend(input); setInput(''); } }}
              className="input"
              placeholder="Type here?"
            />
            <button className="btn" onClick={() => { onSend(input); setInput(''); inputRef.current?.focus(); }} disabled={loading}>Send</button>
          </div>
        </div>
      </div>

      <aside className="card h-max">
        <div className="mb-3 text-base font-semibold">Your selection</div>
        <div className="space-y-2 text-sm">
          <div><span className="text-gray-500">Specialty:</span> {specialty || '?'}</div>
          <div><span className="text-gray-500">Doctor:</span> {doctors.find(d => d.id === doctorId)?.name || '?'}</div>
          <div><span className="text-gray-500">Time:</span> {selectedSlot ? new Date(selectedSlot).toLocaleString() : '?'}</div>
          <div className="h-px bg-gray-200" />
          <div><span className="text-gray-500">Name:</span> {name || '?'}</div>
          <div><span className="text-gray-500">Email:</span> {email || '?'}</div>
          <div><span className="text-gray-500">Symptoms:</span> {symptoms || '?'}</div>
        </div>
      </aside>
    </div>
  );
}
