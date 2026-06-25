import api from './api';

// Students
export const getStudents     = (params) => api.get('/students', { params });
export const getStudent      = (id)     => api.get(`/students/${id}`);
export const createStudent   = (data)   => api.post('/students', data);
export const updateStudent   = (id, d)  => api.put(`/students/${id}`, d);
export const deleteStudent   = (id)     => api.delete(`/students/${id}`);
export const updatePayment   = (id, d)  => api.patch(`/students/${id}/payment`, d);
export const getHighAbsence  = (p)      => api.get('/students/high-absence', { params: p });
export const getUnpaid       = (p)      => api.get('/students/unpaid', { params: p });

// Teachers
export const getTeachers     = (p)      => api.get('/teachers', { params: p });
export const getTeacher      = (id)     => api.get(`/teachers/${id}`);
export const createTeacher   = (data)   => api.post('/teachers', data);
export const updateTeacher   = (id, d)  => api.put(`/teachers/${id}`, d);
export const deleteTeacher   = (id)     => api.delete(`/teachers/${id}`);

// Subjects
export const getSubjects     = ()       => api.get('/subjects');
export const createSubject   = (data)   => api.post('/subjects', data);
export const updateSubject   = (id, d)  => api.put(`/subjects/${id}`, d);
export const deleteSubject   = (id)     => api.delete(`/subjects/${id}`);

// Sessions
export const getSessions     = (p)      => api.get('/sessions', { params: p });
export const createSession   = (data)   => api.post('/sessions', data);
export const updateSession   = (id, d)  => api.put(`/sessions/${id}`, d);
export const deleteSession   = (id)     => api.delete(`/sessions/${id}`);

// Warnings
export const getWarnings     = (p)      => api.get('/warnings', { params: p });
export const resolveWarning  = (id)     => api.patch(`/warnings/${id}/resolve`);
export const deleteWarning   = (id)     => api.delete(`/warnings/${id}`);

// Payments
export const getPayments     = (p)      => api.get('/payments', { params: p });
