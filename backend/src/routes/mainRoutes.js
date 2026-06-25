const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getStudents, getStudent, createStudent, updateStudent,
  deleteStudent, updatePayment, getHighAbsence, getUnpaid,
} = require('../controllers/studentController');
const {
  getTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher,
} = require('../controllers/teacherController');
const {
  getSubjects, createSubject, updateSubject, deleteSubject,
  getSessions, createSession, updateSession, deleteSession, recordAttendance,
  getWarnings, resolveWarning, deleteWarning,
  getPaymentsOverview,
} = require('../controllers/mainController');

// All routes are protected
router.use(protect);

// ─── Students ─────────────────────────────────────────
router.get('/students', getStudents);
router.post('/students', createStudent);
router.get('/students/high-absence', getHighAbsence);
router.get('/students/unpaid', getUnpaid);
router.get('/students/:id', getStudent);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.patch('/students/:id/payment', updatePayment);

// ─── Teachers ─────────────────────────────────────────
router.get('/teachers', getTeachers);
router.post('/teachers', createTeacher);
router.get('/teachers/:id', getTeacher);
router.put('/teachers/:id', updateTeacher);
router.delete('/teachers/:id', deleteTeacher);

// ─── Subjects ─────────────────────────────────────────
router.get('/subjects', getSubjects);
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// ─── Sessions ─────────────────────────────────────────
router.get('/sessions', getSessions);
router.post('/sessions', createSession);
router.put('/sessions/:id', updateSession);
router.delete('/sessions/:id', deleteSession);
router.post('/sessions/:id/attendance', recordAttendance);

// ─── Warnings ─────────────────────────────────────────
router.get('/warnings', getWarnings);
router.patch('/warnings/:id/resolve', resolveWarning);
router.delete('/warnings/:id', deleteWarning);

// ─── Payments ─────────────────────────────────────────
router.get('/payments', getPaymentsOverview);

module.exports = router;
