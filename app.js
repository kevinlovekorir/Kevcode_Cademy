// ============================================================================
// DATA
// ============================================================================

const COURSES = [
  {
    id: "js-fundamentals",
    title: "JavaScript Fundamentals",
    tagline: "Variables to async/await, the language underneath everything",
    level: "Beginner",
    hours: 18,
    price: "KSh 2,500",
    color: "#F5A524",
    modules: [
      { id: "m1", title: "01_getting-started", lessons: [
        { id: "l1", title: "why-javascript.md", minutes: 8 },
        { id: "l2", title: "variables-and-types.md", minutes: 14 },
        { id: "l3", title: "functions.md", minutes: 16 },
      ]},
      { id: "m2", title: "02_the-dom", lessons: [
        { id: "l4", title: "selecting-elements.md", minutes: 12 },
        { id: "l5", title: "events.md", minutes: 15 },
      ]},
      { id: "m3", title: "03_async-js", lessons: [
        { id: "l6", title: "promises.md", minutes: 18 },
        { id: "l7", title: "async-await.md", minutes: 15 },
      ]},
    ],
    quiz: [
      { q: "What does `const` do differently from `let`?", options: ["Nothing, they're identical", "Prevents reassignment of the variable", "Makes the variable global", "Only works inside functions"], answer: 1 },
      { q: "What does `await` do inside an async function?", options: ["Runs code faster", "Pauses execution until the Promise resolves", "Deletes the Promise", "Only works with arrays"], answer: 1 },
    ],
  },
  {
    id: "fullstack-node",
    title: "Full-Stack Engineering with Node.js",
    tagline: "Build and ship a real API-backed application",
    level: "Intermediate",
    hours: 32,
    price: "KSh 6,000",
    color: "#3DDC97",
    modules: [
      { id: "m1", title: "01_express-basics", lessons: [
        { id: "l1", title: "routing.md", minutes: 12 },
        { id: "l2", title: "middleware.md", minutes: 14 },
      ]},
      { id: "m2", title: "02_databases", lessons: [
        { id: "l3", title: "postgres-setup.md", minutes: 20 },
        { id: "l4", title: "queries-and-models.md", minutes: 22 },
      ]},
      { id: "m3", title: "03_auth", lessons: [
        { id: "l5", title: "jwt-sessions.md", minutes: 18 },
        { id: "l6", title: "password-hashing.md", minutes: 10 },
      ]},
    ],
    quiz: [
      { q: "What is middleware in Express?", options: ["A database", "A function that runs between request and response", "A frontend framework", "A type of variable"], answer: 1 },
      { q: "Why hash passwords before storing them?", options: ["To save space", "So the raw password is never stored or exposed", "It's required by JavaScript", "To make login faster"], answer: 1 },
    ],
  },
  {
    id: "python-data",
    title: "Python for Data & AI",
    tagline: "From scripting to your first machine learning model",
    level: "Intermediate",
    hours: 26,
    price: "KSh 5,000",
    color: "#7DA9FF",
    modules: [
      { id: "m1", title: "01_python-core", lessons: [
        { id: "l1", title: "data-structures.md", minutes: 14 },
        { id: "l2", title: "comprehensions.md", minutes: 10 },
      ]},
      { id: "m2", title: "02_pandas-numpy", lessons: [
        { id: "l3", title: "dataframes.md", minutes: 20 },
        { id: "l4", title: "cleaning-data.md", minutes: 18 },
      ]},
    ],
    quiz: [
      { q: "What is a DataFrame primarily used for?", options: ["Styling web pages", "Tabular data manipulation", "Sending emails", "Compiling code"], answer: 1 },
    ],
  },
  {
    id: "career-prep",
    title: "Career Prep: Technical Interviews",
    tagline: "Mock interviews, resume review, negotiation basics",
    level: "All levels",
    hours: 10,
    price: "KSh 1,500",
    color: "#F17DB0",
    modules: [
      { id: "m1", title: "01_interview-formats", lessons: [
        { id: "l1", title: "technical-screens.md", minutes: 12 },
        { id: "l2", title: "system-design-basics.md", minutes: 16 },
      ]},
    ],
    quiz: [
      { q: "In a technical screen, what matters most alongside a correct answer?", options: ["Typing speed", "Explaining your reasoning out loud", "Using the fanciest syntax", "Finishing silently"], answer: 1 },
    ],
  },
];

// ============================================================================
// STATE
// ============================================================================

const State = {
  user: null,               // { name, email }
  authMode: "login",        // 'login' | 'register'
  activeCourseId: COURSES[0].id,
  activeLessonId: null,
  enrollments: {},           // { [courseId]: { completed: [lessonId...], progress: 0-100 } }
  quizAnswers: {},
  quizSubmitted: false,
  chatByCourse: {},          // { [courseId]: [{role, content}] }
};

function icons() { if (window.lucide) lucide.createIcons(); }

// ============================================================================
// ROUTER
// ============================================================================

const Router = {
  view: "landing",
  go(view) {
    this.view = view;
    window.scrollTo(0, 0);
    render();
  },
};

// ============================================================================
// RENDER: top level
// ============================================================================

function render() {
  const landing = document.getElementById("view-landing");
  const auth = document.getElementById("view-auth");
  const app = document.getElementById("view-app");

  const authViews = ["login", "register"];
  const appViews = ["dashboard", "courses", "course", "tutor", "playground", "certificates"];

  landing.style.display = "none";
  auth.style.display = "none";
  app.style.display = "none";

  if (!State.user) {
    if (authViews.includes(Router.view)) {
      auth.style.display = "block";
      renderAuth();
    } else {
      landing.style.display = "block";
      renderLanding();
    }
  } else {
    app.style.display = "flex";
    renderAppShell();
  }
  icons();
}

// ============================================================================
// LANDING
// ============================================================================

function renderLanding() {
  const grid = document.getElementById("landingCourseGrid");
  grid.innerHTML = COURSES.map((c) => `
    <button class="course-row" onclick="Router.go('register')">
      <div class="course-icon" style="background:${c.color}22">
        <i data-lucide="folder-open" size="18" color="${c.color}"></i>
      </div>
      <div style="flex:1">
        <div class="course-row-head">
          <h3>${c.title}</h3>
          <i data-lucide="chevron-right" size="16" color="var(--text-muted)"></i>
        </div>
        <p class="tagline">${c.tagline}</p>
        <div class="course-meta">
          <span>${c.level}</span><span>·</span><span>${c.hours}h</span><span>·</span><span style="color:${c.color}">${c.price}</span>
        </div>
      </div>
    </button>
  `).join("");

  if (!window._typedDone) typeTerminalDemo();

  const toggle = document.getElementById("navToggle");
  const mobile = document.getElementById("navMobile");
  toggle.onclick = () => mobile.classList.toggle("open");
}

function typeTerminalDemo() {
  window._typedDone = true;
  const el = document.getElementById("terminalDemo");
  const lines = [
    { text: "$ ai-tutor ask 'explain closures'", color: "var(--text-muted)" },
    { text: "A closure is a function that remembers the variables from where it was defined, even after that scope has finished running.", color: "var(--text)" },
    { text: "$ progress --course js-fundamentals", color: "var(--text-muted)" },
  ];
  el.innerHTML = "";
  let lineIndex = 0;

  function typeLine() {
    if (lineIndex >= lines.length) {
      const bar = document.createElement("div");
      bar.style.marginTop = "16px";
      bar.style.display = "flex";
      bar.style.alignItems = "center";
      bar.style.gap = "8px";
      bar.innerHTML = `<div style="height:6px;flex:1;border-radius:6px;overflow:hidden;background:var(--border)">
        <div style="height:100%;width:62%;border-radius:6px;background:var(--mint)"></div>
      </div><span style="font-size:12px;color:var(--mint)">62%</span>`;
      el.appendChild(bar);
      return;
    }
    const line = lines[lineIndex];
    const div = document.createElement("div");
    div.style.color = line.color;
    div.style.marginTop = lineIndex > 0 ? "12px" : "0";
    el.appendChild(div);
    let i = 0;
    const iv = setInterval(() => {
      i++;
      div.textContent = line.text.slice(0, i);
      if (i >= line.text.length) {
        clearInterval(iv);
        lineIndex++;
        setTimeout(typeLine, 200);
      }
    }, 22);
  }
  typeLine();
}

// ============================================================================
// AUTH
// ============================================================================

function setAuthMode(mode) {
  State.authMode = mode;
  Router.go(mode);
}

function renderAuth() {
  const mode = Router.view; // 'login' or 'register'
  document.getElementById("authPrompt").textContent = mode === "login" ? "auth --login" : "auth --register";
  document.getElementById("authTitle").textContent = mode === "login" ? "Welcome back" : "Create your account";
  document.getElementById("nameField").style.display = mode === "register" ? "block" : "none";
  document.getElementById("authSubmit").innerHTML = mode === "login"
    ? 'Log in <i data-lucide="arrow-right" size="15"></i>'
    : 'Create account <i data-lucide="arrow-right" size="15"></i>';

  const switchEl = document.getElementById("authSwitch");
  switchEl.innerHTML = mode === "login"
    ? `New here? <button onclick="setAuthMode('register')">Create an account</button>`
    : `Already have an account? <button onclick="setAuthMode('login')">Log in</button>`;

  const form = document.getElementById("authForm");
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById("authName").value;
    const email = document.getElementById("authEmail").value;
    State.user = { name: name || (email ? email.split("@")[0] : "Learner"), email: email || "you@example.com" };
    Router.go("dashboard");
  };
  icons();
}

// ============================================================================
// APP SHELL
// ============================================================================

function renderAppShell() {
  document.getElementById("userAvatar").textContent = State.user.name.slice(0, 1).toUpperCase();
  document.getElementById("userName").textContent = State.user.name;
  document.getElementById("userEmail").textContent = State.user.email;

  const navButtons = document.querySelectorAll("#sidebarNav button");
  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === Router.view || (btn.dataset.view === "courses" && Router.view === "course"));
    btn.onclick = () => Router.go(btn.dataset.view);
  });

  const main = document.getElementById("mainContent");
  const appPages = ["dashboard", "courses", "course", "tutor", "playground", "certificates"];
  const page = appPages.includes(Router.view) ? Router.view : "dashboard";

  const renderers = {
    dashboard: renderDashboard,
    courses: renderCoursesList,
    course: renderCourseView,
    tutor: renderTutor,
    playground: renderPlayground,
    certificates: renderCertificates,
  };
  main.innerHTML = renderers[page]();
  afterPageRender(page);
  icons();
}

function App() {}
App.logout = function () {
  State.user = null;
  Router.go("landing");
};

// ============================================================================
// DASHBOARD
// ============================================================================

function renderDashboard() {
  const enrolledCourses = COURSES.filter((c) => State.enrollments[c.id] !== undefined);
  const streak = 4;
  const xp = Object.values(State.enrollments).reduce((a, e) => a + Math.round(e.progress * 2), 0);

  const rows = enrolledCourses.length === 0
    ? `<div class="empty-state">
         <p>No courses yet. An empty dashboard is an invitation, not a dead end.</p>
         <button class="btn btn-primary" style="margin-top:16px" onclick="Router.go('courses')">Browse courses</button>
       </div>`
    : `<div style="margin-top:16px;display:flex;flex-direction:column;gap:12px">
        ${enrolledCourses.map((c) => `
          <button class="course-row" onclick="openCourse('${c.id}')">
            <div class="course-icon" style="background:${c.color}22"><i data-lucide="folder-open" size="16" color="${c.color}"></i></div>
            <div style="flex:1">
              <p style="font-size:14px;font-weight:500">${c.title}</p>
              <div class="progress-bar"><div class="progress-fill" style="width:${State.enrollments[c.id].progress}%;background:${c.color}"></div></div>
            </div>
            <span class="font-mono" style="font-size:12px;color:var(--text-muted)">${State.enrollments[c.id].progress}%</span>
          </button>
        `).join("")}
       </div>`;

  return `
    <div class="page">
      <p class="prompt">whoami</p>
      <h1>Welcome back, ${State.user.name.split(" ")[0]}</h1>
      <div class="stat-grid">
        <div class="stat-card"><i data-lucide="flame" size="16" color="#F5A524"></i><p class="stat-value">${streak} days</p><p class="stat-label">streak</p></div>
        <div class="stat-card"><i data-lucide="sparkles" size="16" color="#3DDC97"></i><p class="stat-value">${xp}</p><p class="stat-label">xp</p></div>
        <div class="stat-card"><i data-lucide="book-open" size="16" color="#7DA9FF"></i><p class="stat-value">${enrolledCourses.length}</p><p class="stat-label">courses</p></div>
      </div>
      <div style="margin-top:32px">
        <p class="prompt">ls ./my-courses</p>
        ${rows}
      </div>
    </div>
  `;
}

function openCourse(courseId) {
  State.activeCourseId = courseId;
  State.activeLessonId = null;
  State.quizAnswers = {};
  State.quizSubmitted = false;
  Router.go("course");
}

// ============================================================================
// COURSES LIST
// ============================================================================

function renderCoursesList() {
  return `
    <div class="page">
      <p class="prompt">ls ./courses --all</p>
      <h1>Course catalog</h1>
      <div class="grid grid-2">
        ${COURSES.map((c) => {
          const isEnrolled = State.enrollments[c.id] !== undefined;
          return `
            <div class="card">
              <div style="display:flex;align-items:flex-start;gap:12px">
                <div class="course-icon" style="background:${c.color}22"><i data-lucide="folder-open" size="16" color="${c.color}"></i></div>
                <div style="flex:1">
                  <h3>${c.title}</h3>
                  <p style="font-size:12px;color:var(--text-muted);margin-top:4px">${c.tagline}</p>
                </div>
              </div>
              <div class="course-meta" style="margin-top:16px">
                <span>${c.level}</span><span>·</span><span>${c.hours}h</span><span>·</span><span style="color:${c.color}">${c.price}</span>
              </div>
              <button class="btn ${isEnrolled ? "btn-secondary" : "btn-primary"} btn-block" style="margin-top:16px" onclick="enrollAndOpen('${c.id}')">
                ${isEnrolled ? "Continue" : "Enroll"}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function enrollAndOpen(courseId) {
  if (!State.enrollments[courseId]) {
    State.enrollments[courseId] = { completed: [], progress: 0 };
  }
  openCourse(courseId);
}

// ============================================================================
// COURSE VIEW (modules / lessons / quiz)
// ============================================================================

function renderCourseView() {
  const course = COURSES.find((c) => c.id === State.activeCourseId);
  const enrollment = State.enrollments[course.id] || { completed: [], progress: 0 };
  const totalLessons = course.modules.reduce((a, m) => a + m.lessons.length, 0);
  const allDone = enrollment.completed.length >= totalLessons;

  if (!State.activeLessonId) State.activeLessonId = course.modules[0].lessons[0].id;
  const isQuiz = State.activeLessonId === "quiz";
  const activeLesson = isQuiz ? null : findLesson(course, State.activeLessonId);

  const sidebarModules = course.modules.map((m) => `
    <div class="module-group">
      <p class="module-title">${m.title}</p>
      ${m.lessons.map((l) => {
        const done = enrollment.completed.includes(l.id);
        const active = State.activeLessonId === l.id;
        return `
          <button class="lesson-btn ${active ? "active" : ""} ${done ? "done" : ""}" onclick="selectLesson('${l.id}')">
            <i data-lucide="${done ? "check-circle-2" : "file"}" size="13"></i>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.title}</span>
          </button>
        `;
      }).join("")}
    </div>
  `).join("");

  let contentHtml;
  if (isQuiz) {
    contentHtml = renderQuiz(course);
  } else {
    const done = enrollment.completed.includes(activeLesson.id);
    contentHtml = `
      <p class="prompt">cat ./${activeLesson.title}</p>
      <h1>${activeLesson.title.replace(".md", "").replaceAll("-", " ")}</h1>
      <div class="lesson-meta"><i data-lucide="clock" size="13"></i> ${activeLesson.minutes || 10} min read</div>
      <div class="lesson-body">
        <p>This is placeholder lesson content for <strong style="color:var(--text)">${activeLesson.title}</strong>. In production, this pane renders the real lesson body — video, markdown, or an embedded interactive exercise — pulled from the LMS content store.</p>
        <p style="margin-top:12px">Use the playground in the sidebar nav to try what you've just read, or ask the AI tutor if anything's unclear.</p>
      </div>
      <button class="btn ${done ? "btn-secondary" : "btn-primary"}" style="margin-top:24px" onclick="completeLesson('${course.id}','${activeLesson.id}')">
        ${done ? '<i data-lucide="check" size="15"></i> Completed' : "Mark complete"}
      </button>
    `;
  }

  return `
    <div class="course-view">
      <div class="course-sidebar">
        <div class="course-sidebar-head">
          <button onclick="Router.go('courses')">← all courses</button>
          <h2>${course.title}</h2>
        </div>
        ${sidebarModules}
        <div class="module-group">
          <p class="module-title">final</p>
          <button class="lesson-btn ${isQuiz ? "active" : ""}" ${allDone ? "" : "disabled"} onclick="selectLesson('quiz')">
            <i data-lucide="award" size="13"></i> quiz.md ${allDone ? "" : "(locked)"}
          </button>
        </div>
      </div>
      <div class="course-content">
        <div class="page" style="max-width:640px">${contentHtml}</div>
      </div>
    </div>
  `;
}

function findLesson(course, lessonId) {
  for (const m of course.modules) {
    const l = m.lessons.find((l) => l.id === lessonId);
    if (l) return l;
  }
  return null;
}

function selectLesson(lessonId) {
  State.activeLessonId = lessonId;
  State.quizAnswers = {};
  State.quizSubmitted = false;
  render();
}

function completeLesson(courseId, lessonId) {
  const course = COURSES.find((c) => c.id === courseId);
  const total = course.modules.reduce((a, m) => a + m.lessons.length, 0);
  const current = State.enrollments[courseId] || { completed: [], progress: 0 };
  if (!current.completed.includes(lessonId)) current.completed.push(lessonId);
  current.progress = Math.round((current.completed.length / total) * 100);
  State.enrollments[courseId] = current;
  render();
}

function renderQuiz(course) {
  const answered = Object.keys(State.quizAnswers).length;
  const score = State.quizSubmitted
    ? course.quiz.filter((q, i) => State.quizAnswers[i] === q.answer).length
    : null;

  const questions = course.quiz.map((q, i) => `
    <div class="quiz-q">
      <p class="question">${i + 1}. ${q.q}</p>
      ${q.options.map((opt, j) => {
        const selected = State.quizAnswers[i] === j;
        const correct = State.quizSubmitted && j === q.answer;
        const wrong = State.quizSubmitted && selected && j !== q.answer;
        let cls = "quiz-option";
        if (correct) cls += " correct"; else if (wrong) cls += " wrong"; else if (selected) cls += " selected";
        return `
          <button class="${cls}" ${State.quizSubmitted ? "disabled" : ""} onclick="selectQuizAnswer(${i},${j})">
            <i data-lucide="${selected ? "check-circle-2" : "circle"}" size="14" color="${selected ? "var(--accent)" : "var(--text-muted)"}"></i>
            ${opt}
          </button>
        `;
      }).join("")}
    </div>
  `).join("");

  const footer = !State.quizSubmitted
    ? `<button class="btn btn-primary" ${answered < course.quiz.length ? "disabled" : ""} onclick="submitQuiz()">Submit quiz</button>`
    : `<div class="quiz-result">
        <p>Score: ${score}/${course.quiz.length}</p>
        ${score === course.quiz.length ? `<button class="btn btn-primary" style="margin-top:12px" onclick="Router.go('certificates')"><i data-lucide="award" size="15"></i> View certificate</button>` : ""}
       </div>`;

  return `
    <p class="prompt">submit ./quiz.md</p>
    <h1>Final quiz</h1>
    <div style="margin-top:24px">${questions}${footer}</div>
  `;
}

function selectQuizAnswer(qIndex, optIndex) {
  if (State.quizSubmitted) return;
  State.quizAnswers[qIndex] = optIndex;
  render();
}

function submitQuiz() {
  State.quizSubmitted = true;
  render();
}

// ============================================================================
// AI TUTOR
// ============================================================================

function renderTutor() {
  const course = COURSES.find((c) => c.id === State.activeCourseId) || COURSES[0];
  if (!State.chatByCourse[course.id]) {
    State.chatByCourse[course.id] = [
      { role: "assistant", content: `Hi! I'm your AI tutor for ${course.title}. Ask me anything about the material — or paste code you want explained.` },
    ];
  }
  const messages = State.chatByCourse[course.id];

  return `
    <div class="tutor-page">
      <p class="prompt">ai-tutor --course ${course.id}</p>
      <h1 style="margin-bottom:16px">AI Tutor</h1>
      <div class="chat-log" id="chatLog">
        ${messages.map((m) => `<div class="chat-msg ${m.role}">${escapeHtml(m.content)}</div>`).join("")}
      </div>
      <form class="chat-form" id="chatForm">
        <input id="chatInput" placeholder="Ask about closures, APIs, this lesson..." autocomplete="off" />
        <button type="submit" class="btn btn-primary" id="chatSend"><i data-lucide="send" size="15"></i></button>
      </form>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function afterPageRender(page) {
  if (page === "tutor") {
    const log = document.getElementById("chatLog");
    log.scrollTop = log.scrollHeight;
    const form = document.getElementById("chatForm");
    form.onsubmit = handleChatSubmit;
  }
  if (page === "playground") {
    document.getElementById("runCodeBtn").onclick = runPlaygroundCode;
  }
}

async function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;
  const course = COURSES.find((c) => c.id === State.activeCourseId) || COURSES[0];
  const messages = State.chatByCourse[course.id];

  messages.push({ role: "user", content: text });
  input.value = "";
  render();

  const log = document.getElementById("chatLog");
  const loadingEl = document.createElement("div");
  loadingEl.className = "chat-loading";
  loadingEl.innerHTML = `<i data-lucide="loader-2" size="14"></i> thinking…`;
  log.appendChild(loadingEl);
  log.scrollTop = log.scrollHeight;
  icons();
  document.getElementById("chatSend").disabled = true;

  try {
    const system = `You are the AI tutor for KEVCODE_CADEMY, a practical software engineering education platform. The student is currently taking "${course.title}": ${course.tagline}. Curriculum modules: ${course.modules.map((m) => m.title).join(", ")}. Answer clearly and concisely, use short code examples where helpful, and keep answers grounded in practical software engineering.`;
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });
    const data = await res.json();
    const reply = (data.content || []).map((b) => (b.type === "text" ? b.text : "")).join("\n") || "Sorry, I couldn't generate a response just now.";
    messages.push({ role: "assistant", content: reply });
  } catch (err) {
    messages.push({ role: "assistant", content: "Something went wrong reaching the tutor. Try again in a moment." });
  }
  render();
}

// ============================================================================
// PLAYGROUND
// ============================================================================

const DEFAULT_CODE = `// Try it out — this runs in your browser
function fizzbuzz(n) {
  let out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push("FizzBuzz");
    else if (i % 3 === 0) out.push("Fizz");
    else if (i % 5 === 0) out.push("Buzz");
    else out.push(String(i));
  }
  return out;
}

console.log(fizzbuzz(15).join(", "));`;

let playgroundCode = DEFAULT_CODE;
let playgroundOutput = [];
let playgroundError = null;

function renderPlayground() {
  return `
    <div class="page" style="max-width:100%">
      <p class="prompt">run ./playground.js</p>
      <h1>Coding Playground</h1>
      <p style="font-size:14px;color:var(--text-muted);margin-top:4px">JavaScript sandbox — runs entirely in your browser.</p>
      <div class="playground-grid">
        <div class="code-pane">
          <div class="code-pane-head">
            <span>playground.js</span>
            <button class="btn btn-primary" id="runCodeBtn"><i data-lucide="play" size="13"></i> Run</button>
          </div>
          <textarea class="code-editor" id="codeEditor" spellcheck="false">${escapeHtml(playgroundCode)}</textarea>
        </div>
        <div class="code-pane">
          <div class="code-pane-head"><span>output</span></div>
          <div class="code-output" id="codeOutput">${renderPlaygroundOutput()}</div>
        </div>
      </div>
    </div>
  `;
}

function renderPlaygroundOutput() {
  if (playgroundOutput.length === 0 && !playgroundError) {
    return `<div class="output-empty">Run the code to see output here.</div>`;
  }
  let html = playgroundOutput.map((line) => `<div class="output-line">› ${escapeHtml(line)}</div>`).join("");
  if (playgroundError) html += `<div class="output-error">✕ ${escapeHtml(playgroundError)}</div>`;
  return html;
}

function runPlaygroundCode() {
  const editor = document.getElementById("codeEditor");
  playgroundCode = editor.value;
  const logs = [];
  const fakeConsole = { log: (...args) => logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")) };
  playgroundError = null;
  try {
    const fn = new Function("console", playgroundCode);
    fn(fakeConsole);
    playgroundOutput = logs;
  } catch (err) {
    playgroundError = err.message;
    playgroundOutput = logs;
  }
  document.getElementById("codeOutput").innerHTML = renderPlaygroundOutput();
}

// ============================================================================
// CERTIFICATES
// ============================================================================

function renderCertificates() {
  const eligible = COURSES.filter((c) => State.enrollments[c.id] && State.enrollments[c.id].progress === 100);
  const body = eligible.length === 0
    ? `<div class="empty-state"><p>Finish a course and its final quiz to earn a certificate here.</p></div>`
    : eligible.map((c) => `
        <div class="cert-card" style="border-color:${c.color}">
          <div>
            <p class="cert-label">CERTIFICATE OF COMPLETION</p>
            <h3 class="cert-title">${c.title}</h3>
            <p class="cert-verify">verify: kevcode.academy/verify/${c.id}-${Math.random().toString(36).slice(2, 8)}</p>
          </div>
          <i data-lucide="award" size="40" color="${c.color}"></i>
        </div>
      `).join("");

  return `
    <div class="page">
      <p class="prompt">ls ./certificates</p>
      <h1>Certificates</h1>
      <div style="margin-top:24px">${body}</div>
    </div>
  `;
}

// ============================================================================
// INIT
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  render();
});
