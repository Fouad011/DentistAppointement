// models/Appointment.js
import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    phone:     { type: String, trim: true },
    CNI:       { type: String, trim: true },   // اجعلها unique إذا رغبت
    reason:    { type: String, trim: true },
    date:      { type: Date,   required: true } // تاريخ/وقت الموعد
  },
  { timestamps: true }
);

// فهرس على التاريخ لعمليات الفرز/الفلترة السريعة
AppointmentSchema.index({ date: 1 });

// (اختياري) اجعل CNI فريدًا
// AppointmentSchema.index({ CNI: 1 }, { unique: true, sparse: true });

export default mongoose.model("Appointment", AppointmentSchema);

