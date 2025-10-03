import React, { useEffect, useState } from 'react'
import { deleteAppointment, listAppointments, updateAppointment } from '../api';
import { format } from 'date-fns'

export default function AppointmentsList() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10))
  const [q, setQ] = useState('')
  const [CNI, setCNI] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true); setError(null)
    try {
      const data = await listAppointments({ date, q, CNI });
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load() }, []) // initial
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t) }, [date, q, CNI])

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this appointment?')) return;
    try {
      await deleteAppointment(id);
      setItems(items => items.filter(it => it._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const handleEdit = async (id) => {
    const currentReason = items.find(it => it._id === id)?.reason || '';
    const reason = prompt('Update reason for appointment:', currentReason);
    if (reason == null) return;
    try {
      const updatedItem = await updateAppointment(id, { reason });
      setItems(items => items.map(it => it._id === id ? updatedItem : it));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 md:p-6">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-800">Appointments</h2>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <input className="md:col-span-1 rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        <input className="md:col-span-2 rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="Search by name, phone, or reason..." value={q} onChange={e=>setQ(e.target.value)} />
        <input className="md:col-span-1 rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="Filter by CNI" value={CNI} onChange={e=>setCNI(e.target.value)} />
      </div>

      {/* Status Messages */}
      {loading && <p className="text-center text-slate-500 py-4">Loading appointments...</p>}
      {error && <p className="text-center text-red-500 py-4">Error: {error}</p>}
      {!loading && !error && items.length === 0 && <p className="text-center text-slate-500 py-4">No appointments found for the selected criteria.</p>}

      {/* Appointments List */}
      {!loading && !error && items.length > 0 && (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {items.map(it => (
              <div key={it._id} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-slate-800">{it.firstName} {it.lastName}</p>
                    <p className="text-sm text-slate-600">{format(new Date(it.date), 'dd MMM yyyy, HH:mm')}</p>
                  </div>
                  <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{it.CNI || 'No CNI'}</span>
                </div>
                <p className="text-sm text-slate-700 mt-2"><strong>Phone:</strong> {it.phone || '—'}</p>
                <p className="text-sm text-slate-700 mt-1"><strong>Reason:</strong> {it.reason || '—'}</p>
                <div className="flex justify-end space-x-2 mt-4">
                  <button onClick={() => handleEdit(it._id)} className="px-3 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50">Edit</button>
                  <button onClick={() => handleDelete(it._id)} className="px-3 py-1 text-xs font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700">Delete</button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">When</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Patient</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Phone</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">CNI</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Reason</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {items.map(it => (
                  <tr key={it._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{format(new Date(it.date), 'dd MMM yyyy, HH:mm')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{it.firstName} {it.lastName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{it.phone || '—'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700"><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">{it.CNI || '—'}</span></td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{it.reason || '—'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button onClick={() => handleEdit(it._id)} className="text-blue-600 hover:text-blue-900">Edit</button>
                      <button onClick={() => handleDelete(it._id)} className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
