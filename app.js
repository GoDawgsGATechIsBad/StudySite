
// =========================
// 📚 CARDS (SAVE)
// =========================
let cards = JSON.parse(localStorage.getItem("cards")) || [
  { front: "HTML", back: "Structure of a webpage" },
  { front: "CSS", back: "Styles a webpage" },
  { front: "JavaScript", back: "Adds interactivity" }
];

let index = 0;
let showingBack = false;

// swipe control flag
let moved = false;

// =========================
// 💾 SAVE
// =========================
function save() {
  localStorage.setItem("cards", JSON.stringify(cards));
}

// =========================
// 📄 PAGE SWITCH
// =========================
function showPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(page).classList.add("active");
}

// =========================
// 🃏 RENDER CARD
// =========================
function render() {
  if (!cards.length) {
    document.getElementById("text").innerText = "No Cards";
    updateProgress();
    return;
  }

  const c = cards[index];

  document.getElementById("text").innerText =
    showingBack ? c.back : c.front;

  updateProgress();
}

// initial render
render();

// =========================
// 🔁 FLIP
// =========================
function flipCard() {
  showingBack = !showingBack;
  render();
}

// =========================
// RESET FLIP
// =========================
function resetFlip() {
  showingBack = false;
}

// =========================
// ➡ NEXT
// =========================
function next() {
  if (!cards.length) return;

  index = (index + 1) % cards.length;
  resetFlip();
  render();
}

// =========================
// ⬅ PREV
// =========================
function prev() {
  if (!cards.length) return;

  index = (index - 1 + cards.length) % cards.length;
  resetFlip();
  render();
}

// =========================
// ➕ ADD CARD
// =========================
function addCardPrompt() {
  const f = prompt("Question:");
  const b = prompt("Answer:");

  if (!f || !b) return;

  cards.push({ front: f, back: b });
  save();
  render();
}

// =========================
// 🗑 DELETE
// =========================
function deleteCard() {
  if (!cards.length) return;

  cards.splice(index, 1);

  if (index >= cards.length) index = 0;

  save();
  resetFlip();
  render();
}

// =========================
// 📋 IMPORT
// =========================
function openImport() {
  document.getElementById("importBox").classList.remove("hidden");
}

function closeImport() {
  document.getElementById("importBox").classList.add("hidden");
}

function importCards() {
  const text = document.getElementById("importText").value;

  text.split("\n").forEach(line => {
    const parts = line.split("|");

    if (parts.length === 2) {
      cards.push({
        front: parts[0].trim(),
        back: parts[1].trim()
      });
    }
  });

  save();
  render();
  closeImport();
}

// =========================
// 📊 PROGRESS (FIXED)
// =========================
function updateProgress() {
  if (!cards.length) {
    document.getElementById("progressText").innerText = "0 / 0";
    document.getElementById("progressFill").style.width = "0%";
    return;
  }

  const current = index + 1;
  const total = cards.length;

  document.getElementById("progressText").innerText =
    `${current} / ${total}`;

  document.getElementById("progressFill").style.width =
    (current / total) * 100 + "%";
}

// =========================
// 👆 FLIP (CLICK SAFE)
// =========================
document.getElementById("card").addEventListener("click", () => {
  if (moved) return; // prevent swipe-triggered flip
  flipCard();
});

// =========================
// 👉 SWIPE (FIXED + CLEAN)
// =========================
const cardEl = document.getElementById("card");

let startX = 0;
let isDown = false;

cardEl.addEventListener("pointerdown", (e) => {
  isDown = true;
  moved = false;

  startX = e.clientX;
  cardEl.setPointerCapture(e.pointerId);
});

cardEl.addEventListener("pointermove", (e) => {
  if (!isDown) return;

  const dx = e.clientX - startX;

  if (Math.abs(dx) > 10) {
    moved = true;

    cardEl.style.transform =
      `translateX(${dx}px) rotate(${dx / 20}deg)`;
  }
});

cardEl.addEventListener("pointerup", (e) => {
  isDown = false;

  const dx = e.clientX - startX;

  cardEl.style.transform = "none";

  // swipe threshold
  if (Math.abs(dx) > 120) {
    if (dx > 0) next();
    else prev();
  }

  setTimeout(() => {
    moved = false;
  }, 50);
});

// =========================
// 🌙 DARK MODE LOAD
// =========================
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");

  localStorage.setItem(
    "darkMode",
    document.body.classList.contains("dark")
  );
}

// =========================
// 🎯 QUIZ STATE
// =========================
let quiz = [];
let qIndex = 0;
let score = 0;

// =========================
// 🚀 START QUIZ
// =========================
function startQuiz() {
  if (cards.length < 2) {
    document.getElementById("quizBox").innerHTML =
      "<h3>Need at least 2 cards</h3>";
    return;
  }

  quiz = [...cards].sort(() => Math.random() - 0.5);
  qIndex = 0;
  score = 0;

  loadQuestion();
}

// =========================
// 📄 LOAD QUESTION
// =========================
function loadQuestion() {
  const q = quiz[qIndex];

  if (!q) return;

  let options = [q.back];

  // add random wrong answers
  while (options.length < 4) {
    const random = cards[Math.floor(Math.random() * cards.length)].back;
    if (!options.includes(random)) {
      options.push(random);
    }
  }

  options.sort(() => Math.random() - 0.5);

  let html = `
    <h3 style="margin-bottom:10px;">${q.front}</h3>
  `;

  options.forEach(opt => {
    html += `
      <button onclick="answer('${opt}', '${q.back}')">
        ${opt}
      </button>
    `;
  });

  document.getElementById("quizBox").innerHTML = html;

  document.getElementById("score").innerText =
    `Score: ${score} / ${qIndex}`;
}

// =========================
// ✅ ANSWER
// =========================
function answer(selected, correct) {
  if (selected === correct) score++;

  nextQuestion();
}

// =========================
// ➡ NEXT QUESTION
// =========================
function nextQuestion() {
  qIndex++;

  if (qIndex >= quiz.length) {
    document.getElementById("quizBox").innerHTML = `
      <h2>Quiz Complete 🎉</h2>
      <p>Final Score: ${score} / ${quiz.length}</p>
    `;
    return;
  }

  loadQuestion();
}

// =========================
// 🔄 RESTART QUIZ
// =========================
function restartQuiz() {
  startQuiz();
}