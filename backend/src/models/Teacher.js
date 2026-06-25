const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم المدرس مطلوب'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'رقم الهاتف مطلوب'],
      match: [/^01[0125][0-9]{8}$/, 'رقم الهاتف غير صحيح'],
    },
    subjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
      },
    ],
    avatar: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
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

teacherSchema.virtual('studentsCount', {
  ref: 'Student',
  localField: '_id',
  foreignField: 'teacher',
  count: true,
});

teacherSchema.virtual('sessionsCount', {
  ref: 'Session',
  localField: '_id',
  foreignField: 'teacher',
  count: true,
});

module.exports = mongoose.model('Teacher', teacherSchema);
