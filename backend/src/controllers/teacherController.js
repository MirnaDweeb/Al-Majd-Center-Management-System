const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const { sendSuccess, sendError } = require('../utils/response');

const getTeachers = async (req, res, next) => {
  try {
    const { search = '', isActive } = req.query;
    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const teachers = await Teacher.find(filter)
      .populate('subjects', 'name color')
      .sort('name').lean();

    // Add students count per teacher
    const teachersWithCount = await Promise.all(
      teachers.map(async (t) => {
        const studentsCount = await Student.countDocuments({ teacher: t._id, status: 'active' });
        return { ...t, studentsCount };
      })
    );

    return sendSuccess(res, 200, 'قائمة المدرسين', { teachers: teachersWithCount });
  } catch (error) { next(error); }
};

const getTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id).populate('subjects', 'name color centerFee teacherFee');
    if (!teacher) return sendError(res, 404, 'المدرس غير موجود');

    const [studentsCount, students] = await Promise.all([
      Student.countDocuments({ teacher: teacher._id, status: 'active' }),
      Student.find({ teacher: teacher._id, status: 'active' })
        .populate('subject', 'name color')
        .sort('name').lean(),
    ]);

    const unpaidCenter = students.filter(s => s.centerPaymentStatus === 'unpaid').length;
    const unpaidTeacher = students.filter(s => s.teacherPaymentStatus === 'unpaid').length;
    const highAbsence = students.filter(s => s.absenceCount >= 3).length;
    const totalRevenue = students.filter(s => s.teacherPaymentStatus === 'paid')
      .reduce((sum, s) => sum + (s.subject?.teacherFee || 0), 0);

    return sendSuccess(res, 200, 'بيانات المدرس', {
      teacher: { ...teacher.toObject(), studentsCount },
      students,
      stats: { studentsCount, unpaidCenter, unpaidTeacher, highAbsence, totalRevenue },
    });
  } catch (error) { next(error); }
};

const createTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.create(req.body);
    return sendSuccess(res, 201, 'تم إضافة المدرس بنجاح', { teacher });
  } catch (error) { next(error); }
};

const updateTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('subjects', 'name color');
    if (!teacher) return sendError(res, 404, 'المدرس غير موجود');
    return sendSuccess(res, 200, 'تم تحديث بيانات المدرس', { teacher });
  } catch (error) { next(error); }
};

const deleteTeacher = async (req, res, next) => {
  try {
    const hasStudents = await Student.countDocuments({ teacher: req.params.id });
    if (hasStudents > 0) return sendError(res, 400, `لا يمكن حذف المدرس لوجود ${hasStudents} طالب مرتبط به`);
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) return sendError(res, 404, 'المدرس غير موجود');
    return sendSuccess(res, 200, 'تم حذف المدرس بنجاح');
  } catch (error) { next(error); }
};

module.exports = { getTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher };
