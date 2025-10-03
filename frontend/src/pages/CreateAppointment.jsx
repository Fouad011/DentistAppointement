import React, { useState } from 'react'
import { createAppointment } from '../api'

export default function CreateAppointment() {
  const today = new Date().toISOString().slice(0,10)
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', CNI: '', reason: '',
    date: today, time: '10:00'
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)

  const set = (k, v) => setForm(s => ({ ...s, [k]: v }))

  async function onSubmit(e){
    e.preventDefault()
    setBusy(true); setMsg(null)
    try {
      const iso = new Date(`${form.date}T${form.time}:00`).toISOString()
      await createAppointment({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        CNI: form.CNI.trim(),
        reason: form.reason.trim(),
        date: iso
      })
      setMsg({ ok:true, text:'Appointment created ✅' })
      setForm(f => ({ ...f, firstName:'', lastName:'', phone:'', CNI:'', reason:'' }))
    } catch (err) {
      setMsg({ ok:false, text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 md:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">New Appointment</h2>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="First Name*" value={form.firstName} onChange={e=>set('firstName', e.target.value)} required />
          <input className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="Last Name*" value={form.lastName} onChange={e=>set('lastName', e.target.value)} required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="Phone" value={form.phone} onChange={e=>set('phone', e.target.value)} />
          <input className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="CNI" value={form.CNI} onChange={e=>set('CNI', e.target.value)} />
        </div>
        <textarea
          className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Reason for appointment"
          value={form.reason}
          onChange={e=>set('reason', e.target.value)}
          rows="3"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" type="date" value={form.date} onChange={e=>set('date', e.target.value)} required />
          <input className="w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" type="time" value={form.time} onChange={e=>set('time', e.target.value)} required />
        </div>
        <div className="pt-2">
          <button
            type="submit"
            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${busy ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            disabled={busy}
          >
            {busy ? 'Saving…' : 'Create Appointment'}
          </button>
        </div>
      </form>

      {msg && (
        <p className={`mt-4 text-center text-sm font-medium ${msg.ok ? 'text-green-600' : 'text-red-600'}`}>
          {msg.text}
        </p>
      )}
    </div>
  )
}
