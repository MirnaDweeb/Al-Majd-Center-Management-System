const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'المادة مطلوبة'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: [true, 'المدرس مطلوب'],
    },
    grade: {
      type: String,
      required: [true, 'الصف مطلوب'],
    },
    date: {
      type: Date,
      required: [true, 'التاريخ مطلوب'],
    },
    startTime: {
      type: String, // "14:00"
      required: [true, 'وقت البداية مطلوب'],
    },
    endTime: {
      type: String, // "16:00"
      required: [true, 'وقت النهاية مطلوب'],
    },
    room: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['upcoming', 'active', 'finished', 'cancelled'],
      default: 'upcoming',
    },
    attendanceRecords: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Student',
        },
        status: {
          type: String,
          enum: ['present', 'absent', 'late'],
          default: 'absent',
        },
        recordedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    notes: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: compute session status based on current time
sessionSchema.virtual('computedStatus').get(function () {
  const now = new Date();
  const sessionDate = new Date(this.date);
  const [startH, startM] = this.startTime.split(':').map(Number);
  const [endH, endM] = this.endTime.split(':').map(Number);

  const start = new Date(sessionDate);
  start.setHours(startH, startM, 0, 0);

  const end = new Date(sessionDate);
  end.setHours(endH, endM, 0, 0);

  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'active';
  return 'finished';
});

sessionSchema.virtual('presentCount').get(function () {
  return this.attendanceRecords.filter((r) => r.status === 'present').length;
});

sessionSchema.virtual('totalEnrolled').get(function () {
  return this.attendanceRecords.length;
});

module.exports = mongoose.model('Session', sessionSchema);
