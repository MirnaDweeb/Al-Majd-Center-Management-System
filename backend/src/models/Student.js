const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['center', 'teacher'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['paid', 'unpaid', 'partial'],
      default: 'unpaid',
    },
    paidAt: {
      type: Date,
      default: null,
    },
    month: {
      type: String, // "2024-05"
      required: true,
    },
    notes: {
      type: String,
      default: null,
    },
  },
  { _id: true }
);

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم الطالب مطلوب'],
      trim: true,
    },
    code: {
      type: String,
      unique: true,
    },
    phone: {
      type: String,
      default: null,
    },
    parentName: {
      type: String,
      required: [true, 'اسم ولي الأمر مطلوب'],
      trim: true,
    },
    parentPhone: {
      type: String,
      required: [true, 'رقم ولي الأمر مطلوب'],
      match: [/^01[0125][0-9]{8}$/, 'رقم الهاتف غير صحيح'],
    },
    grade: {
      type: String,
      required: [true, 'الصف الدراسي مطلوب'],
      enum: [
        'الاول الابتدائي ',
        'الثاني الابتدائي',
        'الثالث الابتدائي',
        'الرابع الابتدائي',
        'الخامس الابتدائي',
        'السادس الابتدائي',
        'الأول الإعدادي',
        'الثاني الإعدادي',
        'الثالث الإعدادي',
        'الأول الثانوي - علمي',
        'الأول الثانوي - أدبي',
        'الثاني الثانوي - علمي',
        'الثاني الثانوي - أدبي',
        'الثالث الثانوي - علمي',
        'الثالث الثانوي - أدبي',
        
      ],
    },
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
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'graduated'],
      default: 'active',
    },
    centerPaymentStatus: {
      type: String,
      enum: ['paid', 'unpaid', 'partial'],
      default: 'unpaid',
    },
    teacherPaymentStatus: {
      type: String,
      enum: ['paid', 'unpaid', 'partial'],
      default: 'unpaid',
    },
    lastCenterPayment: {
      type: Date,
      default: null,
    },
    lastTeacherPayment: {
      type: Date,
      default: null,
    },
    payments: [paymentSchema],
    absenceCount: {
      type: Number,
      default: 0,
    },
    warningCount: {
      type: Number,
      default: 0,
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

// Auto-generate student code before save
studentSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const count = await mongoose.model('Student').countDocuments();
  this.code = `STU-${String(count + 1).padStart(4, '0')}`;
  next();
});

module.exports = mongoose.model('Student', studentSchema);
