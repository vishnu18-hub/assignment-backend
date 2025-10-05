
const express = require('express');
const router = express.Router();
const {
  listTeacherAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  listPublishedAssignments,
  submitAssignment,
  getMySubmission,
  listSubmissions,
  markReview,
} = require('../controllers/assignmentController');


router.get('/', listTeacherAssignments);
router.post('/', createAssignment);
router.put('/:id', updateAssignment);
router.delete('/:id', deleteAssignment);

router.get('/published', listPublishedAssignments);
router.post('/:id/submit', submitAssignment);
router.get('/:id/my-submission', getMySubmission);

router.get('/:id/submissions', listSubmissions);
router.put('/:id/submissions/:sid', markReview);

module.exports = router;
