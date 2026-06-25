const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم المادة مطلوب'],
      trim: true,
      unique: true,
    },
    icon: {
      type: String,
      default: null,
    },
    color: {
      type: String,
      default: '#2563EB',
    },
   teacher: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Teacher',
  required: false
},
    centerFee: {
      type: Number,
      required: [true, 'رسوم السنتر مطلوبة'],
      min: [0, 'الرسوم لا يمكن أن تكون سالبة'],
    },
    teacherFee: {
      type: Number,
      required: [true, 'رسوم المدرس مطلوبة'],
      min: [0, 'الرسوم لا يمكن أن تكون سالبة'],
    },
    level: {
      type: String,
      enum: ['ابتدائي', 'إعدادي', 'ثانوي'],
      default: 'ثانوي',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    description: {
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

subjectSchema.virtual('studentsCount', {
  ref: 'Student',
  localField: '_id',
  foreignField: 'subject',
  count: true,
});

module.exports = mongoose.model('Subject', subjectSchema);
