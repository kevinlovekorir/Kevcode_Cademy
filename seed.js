const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  const instructorPassword = await bcrypt.hash("Instructor123!", 12);
  const instructor = await prisma.user.upsert({
    where: { email: "instructor@kevcode.academy" },
    update: {},
    create: {
      name: "Kevin Korir",
      email: "instructor@kevcode.academy",
      passwordHash: instructorPassword,
      role: "INSTRUCTOR",
      emailVerified: true,
    },
  });

  const course = await prisma.course.upsert({
    where: { slug: "js-fundamentals" },
    update: {},
    create: {
      title: "JavaScript Fundamentals",
      slug: "js-fundamentals",
      description: "Variables to async/await, the language underneath everything.",
      price: 250000, // KSh 2,500 in cents
      category: "Web Development",
      level: "Beginner",
      published: true,
      instructorId: instructor.id,
      modules: {
        create: [
          {
            title: "01_getting-started",
            order: 1,
            lessons: {
              create: [
                { title: "why-javascript.md", type: "TEXT", order: 1, minutes: 8, content: "Placeholder lesson content." },
                { title: "variables-and-types.md", type: "TEXT", order: 2, minutes: 14, content: "Placeholder lesson content." },
                { title: "functions.md", type: "TEXT", order: 3, minutes: 16, content: "Placeholder lesson content." },
              ],
            },
          },
          {
            title: "02_the-dom",
            order: 2,
            lessons: {
              create: [
                { title: "selecting-elements.md", type: "TEXT", order: 1, minutes: 12, content: "Placeholder lesson content." },
                { title: "events.md", type: "TEXT", order: 2, minutes: 15, content: "Placeholder lesson content." },
              ],
            },
          },
        ],
      },
      quizzes: {
        create: [
          {
            title: "Final Quiz",
            questions: {
              create: [
                {
                  question: "What does `const` do differently from `let`?",
                  options: ["Nothing, they're identical", "Prevents reassignment of the variable", "Makes the variable global", "Only works inside functions"],
                  correctIndex: 1,
                  order: 1,
                },
                {
                  question: "What does `await` do inside an async function?",
                  options: ["Runs code faster", "Pauses execution until the Promise resolves", "Deletes the Promise", "Only works with arrays"],
                  correctIndex: 1,
                  order: 2,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Seeded:", { instructor: instructor.email, course: course.slug });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
