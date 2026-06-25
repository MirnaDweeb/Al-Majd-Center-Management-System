const Subject = require('../models/Subject');
const Session = require('../models/Session');
const Warning = require('../models/Warning');
const Student = require('../models/Student');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

// ══════════════════════════════════════════════════════
// SUBJECTS
// ══════════════════════════════════════════════════════
const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ isActive: true })
      .populate('teacher', 'name phone')
      .sort('name').lean();
    const withCount = await Promise.all(
      subjects.map(async (s) => {
        const count = await Student.countDocuments({ subject: s._id, status: 'active' });
        return { ...s, studentsCount: count };
      })
    );
    return sendSuccess(res, 200, 'قائمة المواد', { subjects: withCount });
  } catch (error) { next(error); }
};

const createSubject = async (req, res, next) => {
  try {
    const subject = await Subject.create(req.body);
    await subject.populate('teacher', 'name');
    return sendSuccess(res, 201, 'تم إضافة المادة بنجاح', { subject });
  } catch (error) { next(error); }
};

const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('teacher', 'name');
    if (!subject) return sendError(res, 404, 'المادة غير موجودة');
    return sendSuccess(res, 200, 'تم تحديث المادة', { subject });
  } catch (error) { next(error); }
};

const deleteSubject = async (req, res, next) => {
  try {
    const hasStudents = await Student.countDocuments({ subject: req.params.id });
    if (hasStudents > 0) return sendError(res, 400, `لا يمكن حذف المادة لوجود ${hasStudents} طالب مرتبط بها`);
    await Subject.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'تم حذف المادة بنجاح');
  } catch (error) { next(error); }
};

// ══════════════════════════════════════════════════════
// SESSIONS
// ══════════════════════════════════════════════════════
const getSessions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, date, subject, teacher, grade, status } = req.query;
    const filter = {};

    if (date) {
      const d = new Date(date);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      filter.date = { $gte: d, $lt: next };
    }
    if (subject) filter.subject = subject;
    if (teacher) filter.teacher = teacher;
    if (grade) filter.grade = grade;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;
    const [sessions, total] = await Promise.all([
      Session.find(filter)
        .populate('subject', 'name color')
        .populate('teacher', 'name')
        .sort({ date: -1, startTime: 1 })
        .skip(skip).limit(parseInt(limit)).lean(),
      Session.countDocuments(filter),
    ]);

    const now = new Date();
    const enriched = sessions.map((s) => {
      const sessionDate = new Date(s.date);
      const [sh, sm] = s.startTime.split(':').map(Number);
      const [eh, em] = s.endTime.split(':').map(Number);
      const start = new Date(sessionDate); start.setHours(sh, sm, 0, 0);
      const end = new Date(sessionDate); end.setHours(eh, em, 0, 0);
      let computedStatus = 'upcoming';
      if (now >= start && now <= end) computedStatus = 'active';
      else if (now > end) computedStatus = 'finished';
      const presentCount = s.attendanceRecords?.filter(r => r.status === 'present').length || 0;
      return { ...s, computedStatus, presentCount, totalEnrolled: s.attendanceRecords?.length || 0 };
    });

    return sendPaginated(res, enriched, total, page, limit);
  } catch (error) { next(error); }
};

const createSession = async (req, res, next) => {
  try {
    const session = await Session.create(req.body);
    await session.populate('subject', 'name color');
    await session.populate('teacher', 'name');
    return sendSuccess(res, 201, 'تم إضافة الحصة بنجاح', { session });
  } catch (error) { next(error); }
};

const updateSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('subject', 'name color').populate('teacher', 'name');
    if (!session) return sendError(res, 404, 'الحصة غير موجودة');
    return sendSuccess(res, 200, 'تم تحديث الحصة', { session });
  } catch (error) { next(error); }
};

const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndDelete(req.params.id);
    if (!session) return sendError(res, 404, 'الحصة غير موجودة');
    return sendSuccess(res, 200, 'تم حذف الحصة بنجاح');
  } catch (error) { next(error); }
};

// Record attendance for a session
const recordAttendance = async (req, res, next) => {
  try {
    const { records } = req.body; // [{ studentId, status }]
    const session = await Session.findById(req.params.id);
    if (!session) return sendError(res, 404, 'الحصة غير موجودة');

    for (const r of records) {
      const existing = session.attendanceRecords.find(a => a.student.toString() === r.studentId);
      if (existing) {
        existing.status = r.status;
      } else {
        session.attendanceRecords.push({ student: r.studentId, status: r.status });
      }

      // Update student absence count
      if (r.status === 'absent') {
        const student = await Student.findById(r.studentId);
        if (student) {
          student.absenceCount += 1;
          await student.save({ validateBeforeSave: false });

          // Auto-create warning if threshold reached
          if (student.absenceCount >= 3) {
            const exists = await Warning.findOne({ student: student._id, type: 'absence', isResolved: false });
            if (!exists) {
              await Warning.create({
                student: student._id,
                type: 'absence',
                message: `تجاوز الطالب الحد المسموح للغياب (${student.absenceCount} مرات)`,
                metadata: { absenceCount: student.absenceCount },
              });
              student.warningCount += 1;
              await student.save({ validateBeforeSave: false });
            }
          }
        }
      }
    }

    await session.save();
    return sendSuccess(res, 200, 'تم تسجيل الحضور', { session });
  } catch (error) { next(error); }
};

// ══════════════════════════════════════════════════════
// WARNINGS
// ══════════════════════════════════════════════════════
const getWarnings = async (req, res, next) => {
  try {
    const { type, isResolved = 'false', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (isResolved !== 'all') filter.isResolved = isResolved === 'true';

    const skip = (page - 1) * limit;
    const [warnings, total] = await Promise.all([
      Warning.find(filter)
        .populate({ path: 'student', select: 'name grade code', populate: { path: 'teacher subject', select: 'name' } })
        .sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
      Warning.countDocuments(filter),
    ]);

    return sendPaginated(res, warnings, total, page, limit);
  } catch (error) { next(error); }
};

const resolveWarning = async (req, res, next) => {
  try {
    const warning = await Warning.findByIdAndUpdate(
      req.params.id, { isResolved: true, resolvedAt: new Date() }, { new: true }
    );
    if (!warning) return sendError(res, 404, 'الإنذار غير موجود');
    return sendSuccess(res, 200, 'تم حل الإنذار', { warning });
  } catch (error) { next(error); }
};

const deleteWarning = async (req, res, next) => {
  try {
    await Warning.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'تم حذف الإنذار');
  } catch (error) { next(error); }
};

// ══════════════════════════════════════════════════════
// PAYMENTS (combined view)
// ══════════════════════════════════════════════════════
const getPaymentsOverview = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, subject, teacher, grade, centerStatus, teacherStatus } = req.query;
    const filter = { status: 'active' };

    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { code: { $regex: search, $options: 'i' } }];
    if (subject) filter.subject = subject;
    if (teacher) filter.teacher = teacher;
    if (grade) filter.grade = grade;
    if (centerStatus) filter.centerPaymentStatus = centerStatus;
    if (teacherStatus) filter.teacherPaymentStatus = teacherStatus;

    const skip = (page - 1) * limit;
    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('subject', 'name color centerFee teacherFee')
        .populate('teacher', 'name')
        .sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
      Student.countDocuments(filter),
    ]);

    // Summary stats
    const [totalPaidCenter, totalUnpaidCenter, totalPaidTeacher, totalUnpaidTeacher] = await Promise.all([
      Student.countDocuments({ status: 'active', centerPaymentStatus: 'paid' }),
      Student.countDocuments({ status: 'active', centerPaymentStatus: 'unpaid' }),
      Student.countDocuments({ status: 'active', teacherPaymentStatus: 'paid' }),
      Student.countDocuments({ status: 'active', teacherPaymentStatus: 'unpaid' }),
    ]);

    return res.status(200).json({
      success: true,
      data: students,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
      summary: { totalPaidCenter, totalUnpaidCenter, totalPaidTeacher, totalUnpaidTeacher },
    });
  } catch (error) { next(error); }
};

module.exports = {
  getSubjects, createSubject, updateSubject, deleteSubject,
  getSessions, createSession, updateSession, deleteSession, recordAttendance,
  getWarnings, resolveWarning, deleteWarning,
  getPaymentsOverview,
};
