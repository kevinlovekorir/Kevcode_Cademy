const { v4: uuidv4 } = require("uuid");
const prisma = require("../config/db");

async function myEnrollments(req, res, next) {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.id },
      include: { course: true },
    });
    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
}

async function enroll(req, res, next) {
  try {
    const { courseId } = req.body;
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ error: "Course not found" });

    // Free courses enroll immediately. Paid courses should be enrolled by the
    // payment webhook handler after a successful charge — see payment.controller.js
    if (course.price > 0) {
      return res.status(402).json({ error: "This course requires payment. Use /api/payments/checkout first." });
    }

    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: req.user.id, courseId } },
      update: {},
      create: { userId: req.user.id, courseId },
    });

    res.status(201).json({ enrollment });
  } catch (err) {
    next(err);
  }
}

async function completeLesson(req, res, next) {
  try {
    const { courseId, lessonId } = req.body;

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId } },
    });
    if (!enrollment) return res.status(404).json({ error: "Not enrolled in this course" });

    await prisma.lessonCompletion.upsert({
      where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
      update: {},
      create: { enrollmentId: enrollment.id, lessonId },
    });

    const totalLessons = await prisma.lesson.count({ where: { module: { courseId } } });
    const completedCount = await prisma.lessonCompletion.count({ where: { enrollmentId: enrollment.id } });
    const progressPct = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

    const updated = await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        progressPct,
        status: progressPct === 100 ? "COMPLETED" : "ACTIVE",
        completedAt: progressPct === 100 ? new Date() : null,
      },
    });

    res.json({ enrollment: updated });
  } catch (err) {
    next(err);
  }
}

async function submitQuiz(req, res, next) {
  try {
    const { quizId, answers } = req.body; // answers: { [questionId]: selectedIndex }

    const quiz = await prisma.quiz.findUnique({ where: { id: quizId }, include: { questions: true } });
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    let score = 0;
    for (const q of quiz.questions) {
      if (answers[q.id] === q.correctIndex) score++;
    }

    await prisma.quizAttempt.create({
      data: { quizId, userId: req.user.id, score, total: quiz.questions.length, answers },
    });

    let certificate = null;
    // Full marks issues a certificate automatically
    if (score === quiz.questions.length) {
      certificate = await prisma.certificate.upsert({
        where: { userId_courseId: { userId: req.user.id, courseId: quiz.courseId } },
        update: {},
        create: {
          userId: req.user.id,
          courseId: quiz.courseId,
          verificationCode: uuidv4().slice(0, 8).toUpperCase(),
        },
      });
    }

    res.json({ score, total: quiz.questions.length, certificate });
  } catch (err) {
    next(err);
  }
}

module.exports = { myEnrollments, enroll, completeLesson, submitQuiz };
