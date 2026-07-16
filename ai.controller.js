const prisma = require("../config/db");
const { askTutor } = require("../services/ai.service");

async function chat(req, res, next) {
  try {
    const { conversationId, message, courseId } = req.body;
    if (!message || !message.trim()) return res.status(400).json({ error: "Message is required" });

    let conversation = conversationId
      ? await prisma.aIConversation.findUnique({ where: { id: conversationId } })
      : null;

    const history = conversation ? conversation.messages : [];
    const nextHistory = [...history, { role: "user", content: message, timestamp: new Date().toISOString() }];

    const course = courseId
      ? await prisma.course.findUnique({ where: { id: courseId }, include: { modules: true } })
      : null;

    const reply = await askTutor({
      messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
      course,
    });

    const finalHistory = [...nextHistory, { role: "assistant", content: reply, timestamp: new Date().toISOString() }];

    if (conversation) {
      conversation = await prisma.aIConversation.update({
        where: { id: conversation.id },
        data: { messages: finalHistory },
      });
    } else {
      conversation = await prisma.aIConversation.create({
        data: { userId: req.user.id, courseId, messages: finalHistory },
      });
    }

    res.json({ conversationId: conversation.id, reply });
  } catch (err) {
    next(err);
  }
}

module.exports = { chat };
