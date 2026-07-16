const express = require("express");
const { listCourses, getCourse, createCourse } = require("../controllers/course.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", listCourses);
router.get("/:slug", getCourse);
router.post("/", requireAuth, requireRole("INSTRUCTOR", "ADMIN", "SUPER_ADMIN"), createCourse);

module.exports = router;
