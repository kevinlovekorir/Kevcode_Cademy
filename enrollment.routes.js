const express = require("express");
const { myEnrollments, enroll, completeLesson, submitQuiz } = require("../controllers/enrollment.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);
router.get("/", myEnrollments);
router.post("/", enroll);
router.post("/complete-lesson", completeLesson);
router.post("/submit-quiz", submitQuiz);

module.exports = router;
