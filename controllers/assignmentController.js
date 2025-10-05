
const { Assignment, Submission, User } = require('../models');
const { Op } = require('sequelize');

const listTeacherAssignments = async (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const status = req.query.status;
  const where = { teacherId: req.user.id };
  if (status) where.status = status;
  const list = await Assignment.findAll({ where });
  return res.json(list);
};

const createAssignment = async (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { title, description, dueDate } = req.body;
  const asn = await Assignment.create({
    title,
    description,
    dueDate,
    teacherId: req.user.id,
    status: 'Draft',
  });
  return res.json(asn);
};

const updateAssignment = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const asn = await Assignment.findByPk(id);
  if (!asn) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (asn.teacherId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  if (updates.status) {
    const cur = asn.status;
    if (
      !(cur === 'Draft' && updates.status === 'Published') &&
      !(cur === 'Published' && updates.status === 'Completed')
    ) {
      return res.status(400).json({ message: 'Invalid status transition' });
    }
  }
  await asn.update(updates);
  return res.json(asn);
};

const deleteAssignment = async (req, res) => {
  const { id } = req.params;
  const asn = await Assignment.findByPk(id);
  if (!asn) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (asn.teacherId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  if (asn.status !== 'Draft') {
    return res.status(400).json({ message: 'Only draft assignments can be deleted' });
  }
  await asn.destroy();
  return res.json({ message: 'Deleted' });
};

const listPublishedAssignments = async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const list = await Assignment.findAll({ where: { status: 'Published' } });
  return res.json(list);
};

const submitAssignment = async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { id } = req.params;
  const { answer } = req.body;
  const asn = await Assignment.findByPk(id);
  if (!asn) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (asn.status !== 'Published') {
    return res.status(400).json({ message: 'Cannot submit if not published' });
  }
  if (asn.dueDate && new Date() > asn.dueDate) {
    return res.status(400).json({ message: 'Past due date' });
  }
  const existing = await Submission.findOne({
    where: { assignmentId: id, studentId: req.user.id },
  });
  if (existing) {
    return res.status(400).json({ message: 'Already submitted' });
  }
  const sub = await Submission.create({
    assignmentId: id,
    studentId: req.user.id,
    answer,
    submittedAt: new Date(),
  });
  return res.json(sub);
};

const getMySubmission = async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { id } = req.params;
  const sub = await Submission.findOne({
    where: { assignmentId: id, studentId: req.user.id },
    include: [{ model: User, as: 'student', attributes: ['name', 'email'] }],
  });
  if (!sub) {
    return res.json({});
  }
  return res.json({
    answer: sub.answer,
    submittedAt: sub.submittedAt,
    reviewed: sub.reviewed,
  });
};

const listSubmissions = async (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { id } = req.params;
  const asn = await Assignment.findByPk(id);
  if (!asn) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (asn.teacherId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const subs = await Submission.findAll({
    where: { assignmentId: id },
    include: [{ model: User, as: 'student', attributes: ['name', 'email'] }],
  });
  return res.json(subs);
};

const markReview = async (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const { id, sid } = req.params;
  const { reviewed } = req.body;
  const asn = await Assignment.findByPk(id);
  if (!asn) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (asn.teacherId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const sub = await Submission.findOne({ where: { id: sid, assignmentId: id } });
  if (!sub) {
    return res.status(404).json({ message: 'Submission not found' });
  }
  await sub.update({ reviewed });
  return res.json(sub);
};

module.exports = {
  listTeacherAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  listPublishedAssignments,
  submitAssignment,
  getMySubmission,
  listSubmissions,
  markReview,
};
