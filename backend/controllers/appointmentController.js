// controllers/appointmentController.js
import Appointment from "../models/Appointment.js";

// تحويل YYYY-MM-DD إلى بداية/نهاية اليوم (UTC)
function dayRange(yyyyMmDd) {
  if (!yyyyMmDd) return null;
  const from = new Date(`${yyyyMmDd}T00:00:00.000Z`);
  const to   = new Date(`${yyyyMmDd}T23:59:59.999Z`);
  return { from, to };
}

// GET /api/appointments?date=YYYY-MM-DD&q=...
export async function listAppointments(req, res) {
  try {
    const { date, q } = req.query;
    const filter = {};

    if (date) {
      const r = dayRange(date);
      if (r) filter.date = { $gte: r.from, $lte: r.to };
    }

    if (q) {
      const regex = { $regex: q, $options: "i" };
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { phone: regex },
        { CNI: regex },
        { reason: regex },
      ];
    }

    const items = await Appointment.find(filter).sort({ date: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /api/appointments
export async function createAppointment(req, res) {
  try {
    const { firstName, lastName, phone, CNI, reason, date } = req.body;
    if (!firstName || !lastName || !date) {
      return res.status(400).json({ error: "firstName, lastName, and date are required" });
    }

    const dateObj = new Date(date);

    const conflict = await Appointment.findOne({ date: dateObj });
    if (conflict) return res.status(409).json({ error: "Time slot already booked" });

    const appt = await Appointment.create({
      firstName,
      lastName,
      phone,
      CNI,
      reason,
      date: dateObj,
    });

    res.status(201).json(appt);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/appointments/:id
export async function updateAppointment(req, res) {
  try {
    const payload = { ...req.body };
    if (payload.date) payload.date = new Date(payload.date);

    const updated = await Appointment.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/appointments/:id
export async function deleteAppointment(req, res) {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
