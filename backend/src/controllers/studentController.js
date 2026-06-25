const Student = require('../models/Student');
const Warning = require('../models/Warning');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

// ─── Get all students ─────────────────────────────────────────────────────────
const getStudents = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 10, search = '', grade, subject,
      teacher, centerPayment, teacherPayment, status, sort = '-createdAt',
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { parentPhone: { $regex: search, $options: 'i' } },
      ];
    }
    if (grade) filter.grade = grade;
    if (subject) filter.subject = subject;
    if (teacher) filter.teacher = teacher;
    if (centerPayment) filter.centerPaymentStatus = centerPayment;
    if (teacherPayment) filter.teacherPaymentStatus = teacherPayment;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;
    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('subject', 'name color centerFee teacherFee')
        .populate('teacher', 'name phone')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Student.countDocuments(filter),
    ]);

    return sendPaginated(res, students, total, page, limit);
  } catch (error) {
    next(error);
  }
};

// ─── Get single student ───────────────────────────────────────────────────────
const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('subject', 'name color centerFee teacherFee')
      .populate('teacher', 'name phone');

    if (!student) return sendError(res, 404, 'الطالب غير موجود');

    const warnings = await Warning.find({ student: student._id, isResolved: false })
      .sort('-createdAt').lean();

    return sendSuccess(res, 200, 'بيانات الطالب', { student, warnings });
  } catch (error) {
    next(error);
  }
};

// ─── Create student ───────────────────────────────────────────────────────────
const createStudent = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    await student.populate('subject', 'name color');
    await student.populate('teacher', 'name');
    return sendSuccess(res, 201, 'تم إضافة الطالب بنجاح', { student });
  } catch (error) {
    next(error);
  }
};

// ─── Update student ───────────────────────────────────────────────────────────
const updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    })
      .populate('subject', 'name color')
      .populate('teacher', 'name');

    if (!student) return sendError(res, 404, 'الطالب غير موجود');
    return sendSuccess(res, 200, 'تم تحديث بيانات الطالب', { student });
  } catch (error) {
    next(error);
  }
};

// ─── Delete student ───────────────────────────────────────────────────────────
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return sendError(res, 404, 'الطالب غير موجود');
    await Warning.deleteMany({ student: req.params.id });
    return sendSuccess(res, 200, 'تم حذف الطالب بنجاح');
  } catch (error) {
    next(error);
  }
};

// ─── Update payment status ────────────────────────────────────────────────────
const updatePayment = async (req, res, next) => {
  try {
    const { type, status } = req.body;
    if (!['center', 'teacher'].includes(type)) return sendError(res, 400, 'نوع الدفع غير صحيح');
    if (!['paid', 'unpaid', 'partial'].includes(status)) return sendError(res, 400, 'حالة الدفع غير صحيحة');

    const update = {};
    if (type === 'center') {
      update.centerPaymentStatus = status;
      if (status === 'paid') update.lastCenterPayment = new Date();
    } else {
      update.teacherPaymentStatus = status;
      if (status === 'paid') update.lastTeacherPayment = new Date();
    }

    const student = await Student.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!student) return sendError(res, 404, 'الطالب غير موجود');

    // Auto-resolve payment warning if now paid
    if (status === 'paid') {
      const warningType = type === 'center' ? 'center_payment' : 'teacher_payment';
      await Warning.updateMany(
        { student: student._id, type: warningType, isResolved: false },
        { isResolved: true, resolvedAt: new Date() }
      );
    }

    return sendSuccess(res, 200, 'تم تحديث حالة الدفع', { student });
  } catch (error) {
    next(error);
  }
};

// ─── Get students with high absence ──────────────────────────────────────────
const getHighAbsence = async (req, res, next) => {
  try {
    const { threshold = 3 } = req.query;
    const students = await Student.find({
      status: 'active',
      absenceCount: { $gte: parseInt(threshold) },
    })
      .populate('subject', 'name color')
      .populate('teacher', 'name')
      .sort('-absenceCount')
      .lean();

    return sendSuccess(res, 200, 'الطلاب كثيري الغياب', { students, count: students.length });
  } catch (error) {
    next(error);
  }
};

// ─── Get unpaid students ──────────────────────────────────────────────────────
const getUnpaid = async (req, res, next) => {
  try {
    const { type = 'center', subject, teacher, grade } = req.query;
    const filter = { status: 'active' };

    if (type === 'center') filter.centerPaymentStatus = 'unpaid';
    else filter.teacherPaymentStatus = 'unpaid';

    if (subject) filter.subject = subject;
    if (teacher) filter.teacher = teacher;
    if (grade) filter.grade = grade;

    const students = await Student.find(filter)
      .populate('subject', 'name color centerFee teacherFee')
      .populate('teacher', 'name')
      .sort('name')
      .lean();

    return sendSuccess(res, 200, 'الطلاب غير الدافعين', { students, count: students.length });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents, getStudent, createStudent, updateStudent,
  deleteStudent, updatePayment, getHighAbsence, getUnpaid,
};
