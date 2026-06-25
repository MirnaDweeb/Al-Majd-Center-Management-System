const mongoose = require('mongoose');

const warningSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    type: {
      type: String,
      enum: ['absence', 'center_payment', 'teacher_payment'],
      required: true,
    },
    message: {
      type: String,
      required: [true, 'رسالة الإنذار مطلوبة'],
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    notificationSent: {
      type: Boolean,
      default: false,
    },
    notificationSentAt: {
      type: Date,
      default: null,
    },
    metadata: {
      absenceCount: { type: Number, default: null },
      unpaidMonths: { type: Number, default: null },
      amount: { type: Number, default: null },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

warningSchema.index({ student: 1, type: 1 });
warningSchema.index({ isResolved: 1 });

module.exports = mongoose.model('Warning', warningSchema);
