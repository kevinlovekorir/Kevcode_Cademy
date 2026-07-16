const prisma = require("../config/db");

async function listCourses(req, res, next) {
  try {
    const courses = await prisma.course.findMany({
      where: { published: true },
      include: { instructor: { select: { name: true } }, modules: { select: { id: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

async function getCourse(req, res, next) {
  try {
    const course = await prisma.course.findUnique({
      where: { slug: req.params.slug },
      include: {
        instructor: { select: { name: true } },
        modules: { orderBy: { order: "asc" }, include: { lessons: { orderBy: { order: "asc" } } } },
        quizzes: { include: { questions: { select: { id: true, question: true, options: true, order: true } } } },
      },
    });
    if (!course) return res.status(404).json({ error: "Course not found" });
    res.json({ course });
  } catch (err) {
    next(err);
  }
}

async function createCourse(req, res, next) {
  try {
    const { title, slug, description, price, category, level } = req.body;
    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description,
        price,
        category,
        level,
        instructorId: req.user.id,
      },
    });
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
}

module.exports = { listCourses, getCourse, createCourse };
