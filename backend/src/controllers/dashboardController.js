const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Subject = require('../models/Subject');
const Session = require('../models/Session');
const Warning = require('../models/Warning');
const { sendSuccess } = require('../utils/response');

// ─── Get Dashboard Stats ──────────────────────────────────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    // Run all queries in parallel
    const [
      totalStudents,
      totalTeachers,
      totalSubjects,
      todaySessions,
      unpaidCenter,
      unpaidTeacher,
      highAbsence,
      activeWarnings,
      activeSessions,
      recentWarnings,
    ] = await Promise.all([
      // Total active students
      Student.countDocuments({ status: 'active' }),

      // Total active teachers
      Teacher.countDocuments({ isActive: true }),

      // Total active subjects
      Subject.countDocuments({ isActive: true }),

      // Today's sessions
      Session.find({ date: { $gte: todayStart, $lt: todayEnd } })
        .populate('subject', 'name color')
        .populate('teacher', 'name')
        .lean(),

      // Students who haven't paid center
      Student.countDocuments({ status: 'active', centerPaymentStatus: 'unpaid' }),

      // Students who haven't paid teacher
      Student.countDocuments({ status: 'active', teacherPaymentStatus: 'unpaid' }),

      // Students with high absence (>= 3)
      Student.countDocuments({ status: 'active', absenceCount: { $gte: 3 } }),

      // Active warnings count
      Warning.countDocuments({ isResolved: false }),

      // Currently active sessions (status computed by time)
      Session.find({ date: { $gte: todayStart, $lt: todayEnd } })
        .populate('subject', 'name color')
        .populate('teacher', 'name')
        .lean(),

      // Recent unresolved warnings
      Warning.find({ isResolved: false })
        .populate('student', 'name grade')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Classify today's sessions by computed status
    const classifiedSessions = activeSessions.map((session) => {
      const date = new Date(session.date);
      const [sh, sm] = session.startTime.split(':').map(Number);
      const [eh, em] = session.endTime.split(':').map(Number);
      const start = new Date(date.setHours(sh, sm, 0, 0));
      const end = new Date(date.setHours(eh, em, 0, 0));

      let status = 'upcoming';
      if (now >= start && now <= end) status = 'active';
      else if (now > end) status = 'finished';

      const presentCount = session.attendanceRecords?.filter(
        (r) => r.status === 'present'
      ).length || 0;

      return { ...session, computedStatus: status, presentCount };
    });

    return sendSuccess(res, 200, 'إحصائيات لوحة التحكم', {
      stats: {
        totalStudents,
        totalTeachers,
        totalSubjects,
        todaySessionsCount: todaySessions.length,
        unpaidCenter,
        unpaidTeacher,
        highAbsence,
        activeWarnings,
      },
      todaySessions: classifiedSessions,
      recentWarnings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
