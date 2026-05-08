// =============================================
// SIUVIMO OPERATORIAUS TESTŲ SISTEMA v9.4
// Pilna versija su gražiais rezultatais ir aiškia klaidų peržiūra
// =============================================

let tests = [];
let currentTest = null;
let currentQuestion = 0;
let answers = [];
let timer;
let timeLeft;

// ================= LOAD TESTS =================
fetch('tests/tests.json?v=' + Date.now())
  .then(r => r.json())
  .then(data => {
    tests = data;
    renderTestList();
  })
  .catch(err => {
    console.error(err);
    alert("Klaida: Nepavyko užkrauti testų sąrašo.");
  });

function renderTestList() {
  const list = document.getElementById('testList');
  if (!list) return;
  list.innerHTML = '';

  tests.forEach(test => {
    const div = document.createElement('div');
    div.className = 'test-card';
    div.innerHTML = `<h3>${test.title}</h3><p>Laikas: ${test.timeLimit} min.</p>`;
    div.onclick = () => loadTest(test.file);
    list.appendChild(div);
  });

  const randomBtn = document.createElement('div');
  randomBtn.className = 'test-card';
  randomBtn.innerHTML = `<h3>🎲 50 Klausimų testas</h3><p>Atsitiktiniai klausimai iš visų testų</p>`;
  randomBtn.onclick = () => generateRandomTest(50);
  list.appendChild(randomBtn);
}

// Shuffle helper
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// ================= LOAD TEST =================
function loadTest(file) {
  fetch(`tests/${file}?v=` + Date.now())
    .then(r => r.json())
    .then(data => {
      currentTest = data;
      currentTest.questions = currentTest.questions.map(q => {
        if (!Array.isArray(q.correct)) q.correct = [q.correct];
        const shuffledQ = JSON.parse(JSON.stringify(q));
        const paired = shuffledQ.options.map((text, index) => ({ text, index }));
        shuffle(paired);
        shuffledQ.options = paired.map(p => p.text);
        shuffledQ.correct = paired
          .filter(p => q.correct.includes(p.index))
          .map(p => paired.indexOf(p));
        return shuffledQ;
      });
      shuffle(currentTest.questions);
      startTest();
    })
    .catch(err => alert("Nepavyko įkelti testo: " + file));
}

async function generateRandomTest(count = 50) {
  let allQuestions = [];
  for (let t of tests) {
    try {
      const res = await fetch(`tests/${t.file}?v=` + Date.now());
      if (!res.ok) continue;
      const data = await res.json();
      data.questions.forEach(q => {
        if (!Array.isArray(q.correct)) q.correct = [q.correct];
        allQuestions.push(JSON.parse(JSON.stringify(q)));
      });
    } catch(e) {}
  }
  shuffle(allQuestions);
  const selected = allQuestions.slice(0, Math.min(count, allQuestions.length));

  currentTest = {
    title: "🎲 50 Klausimų testas",
    timeLimit: Math.ceil(count / 1.2),
    questions: selected.map(q => {
      const shuffledQ = JSON.parse(JSON.stringify(q));
      const paired = shuffledQ.options.map((text, index) => ({ text, index }));
      shuffle(paired);
      shuffledQ.options = paired.map(p => p.text);
      shuffledQ.correct = paired
        .filter(p => q.correct.includes(p.index))
        .map(p => paired.indexOf(p));
      return shuffledQ;
    })
  };
  startTest();
}

function startTest() {
  currentQuestion = 0;
  answers = new Array(currentTest.questions.length).fill().map(() => []);
  timeLeft = currentTest.timeLimit * 60;

  document.getElementById('test-list-screen').style.display = 'none';
  document.getElementById('test-screen').style.display = 'flex';
  document.getElementById('result-screen').style.display = 'none';

  document.getElementById('testTitle').innerText = currentTest.title;

  startTimer();
  showQuestion();
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.innerText = `${min}:${sec.toString().padStart(2, '0')}`;
    if (timeLeft <= 0) finishTest();
    timeLeft--;
  }, 1000);
}

function showQuestion() {
  const q = currentTest.questions[currentQuestion];
  const container = document.getElementById('questionContainer');
  if (!container) return;

  const isMulti = q.correct.length > 1;
  let html = `<div class="question-card"><h3>${currentQuestion + 1}. ${q.question}</h3>`;

  if (q.image) html += `<div class="question-image"><img src="${q.image}" alt="Klausimo iliustracija"></div>`;

  if (isMulti) html += `<div class="multi-info">Pažymėkite <strong>${q.correct.length}</strong> tinkamus atsakymus.</div>`;

  q.options.forEach((option, i) => {
    const letter = String.fromCharCode(65 + i) + '. ';
    if (isMulti) {
      const checked = answers[currentQuestion].includes(i) ? 'checked' : '';
      html += `
        <label class="option-label ${answers[currentQuestion].includes(i) ? 'selected' : ''}">
          <input type="checkbox" ${checked} onchange="toggleAnswer(${i})">
          ${letter}${option}
        </label>`;
    } else {
      const selected = answers[currentQuestion][0] === i ? 'selected' : '';
      html += `
        <button class="option ${selected}" onclick="selectAnswer(${i})">
          ${letter}${option}
        </button>`;
    }
  });

  html += '</div>';
  container.innerHTML = html;

  renderQuestionGrid();
  updateProgress();
  updateNavButtons();
}

function selectAnswer(i) { answers[currentQuestion] = [i]; showQuestion(); }
function toggleAnswer(i) {
  const arr = answers[currentQuestion];
  const pos = arr.indexOf(i);
  if (pos === -1) arr.push(i);
  else arr.splice(pos, 1);
  showQuestion();
}

function renderQuestionGrid() {
  const grid = document.getElementById('questionGrid');
  if (!grid) return;
  grid.innerHTML = '';
  currentTest.questions.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'question-btn';
    if (i === currentQuestion) btn.classList.add('current');
    if (answers[i] && answers[i].length > 0) btn.classList.add('answered');
    btn.textContent = i + 1;
    btn.onclick = () => { currentQuestion = i; showQuestion(); };
    grid.appendChild(btn);
  });
}

function updateProgress() {
  const bar = document.getElementById('progressBar');
  if (!bar) return;
  const percent = Math.round(((currentQuestion + 1) / currentTest.questions.length) * 100);
  bar.style.width = percent + '%';
}

function updateNavButtons() {
  const nextBtn = document.querySelector('.nav-buttons .primary-btn');
  if (nextBtn) {
    const isLast = currentQuestion === currentTest.questions.length - 1;
    nextBtn.textContent = isLast ? 'Baigti testą ✓' : 'Toliau →';
  }
}

function prevQuestion() {
  if (currentQuestion > 0) { currentQuestion--; showQuestion(); }
}

function nextQuestion() {
  if (currentQuestion < currentTest.questions.length - 1) {
    currentQuestion++;
    showQuestion();
  } else {
    finishTest();
  }
}

function finishTestEarly() {
  if (confirm("Ar tikrai nori baigti testą dabar?")) finishTest();
}

// ====================== PAŽYMIO FUNKCIJA ======================
function getGrade(percent) {
  if (percent < 40) return { grade: 1, text: "NEĮSKAITYTA", color: "#ef4444", emoji: "😞" };
  if (percent < 50) return { grade: 4, text: "4 (NEĮSKAITYTA)", color: "#f59e0b", emoji: "😕" };
  if (percent < 60) return { grade: 5, text: "5 (NEĮSKAITYTA)", color: "#eab308", emoji: "🙂" };
  if (percent < 70) return { grade: 6, text: "6 (ĮSKAITYTA)", color: "#84cc16", emoji: "🙂" };
  if (percent < 80) return { grade: 7, text: "7 (ĮSKAITYTA)", color: "#22c55e", emoji: "😊" };
  if (percent < 90) return { grade: 8, text: "8 (ĮSKAITYTA)", color: "#10b981", emoji: "😊" };
  if (percent < 95) return { grade: 9, text: "9 (ĮSKAITYTA)", color: "#06b67f", emoji: "😄" };
  return { grade: 10, text: "10 (ĮSKAITYTA)", color: "#10b981", emoji: "🎉" };
}

// ====================== FINISH TEST ======================
function finishTest() {
  clearInterval(timer);

  let correctCount = 0;
  const resultsData = [];

  currentTest.questions.forEach((q, i) => {
    const user = (answers[i] || []).slice().sort((a,b)=>a-b);
    const correct = q.correct.slice().sort((a,b)=>a-b);
    const isCorrect = JSON.stringify(user) === JSON.stringify(correct);
    if (isCorrect) correctCount++;

    resultsData.push({
      question: q.question,
      image: q.image || null,
      options: q.options,
      userAnswers: user,
      correctAnswers: correct,
      isCorrect: isCorrect
    });
  });

  const percent = Math.round((correctCount / currentTest.questions.length) * 100);
  const gradeInfo = getGrade(percent);

  document.getElementById('test-screen').style.display = 'none';
  document.getElementById('result-screen').style.display = 'block';

  document.getElementById('resultText').innerHTML = `
    <h2>Testas baigtas!</h2>
    <p><strong>${correctCount} / ${currentTest.questions.length} (${percent}%)</strong></p>
    
    <div style="font-size: 3.4rem; margin: 35px 0; color: ${gradeInfo.color};">
      ${gradeInfo.emoji} <strong>${gradeInfo.text}</strong> ${gradeInfo.emoji}
    </div>

    <button onclick="showDetailedResults()" class="result-main-btn">
      Peržiūrėti visus atsakymus ir klaidas
    </button>
  `;

  window.testResults = { resultsData, percent, correctCount, total: currentTest.questions.length, gradeInfo };
}

// ====================== GRAŽŪS DETALŪS REZULTATAI ======================
function showDetailedResults() {
  const r = window.testResults;
  if (!r) return;

  let html = `
    <div class="detailed-results">
      <h2>Testo rezultatai</h2>
      <p><strong>${r.correctCount} iš ${r.total} (${r.percent}%)</strong></p>
      
      <div style="font-size: 3.2rem; margin: 30px 0; color: ${r.gradeInfo.color};">
        ${r.gradeInfo.emoji} ${r.gradeInfo.text} ${r.gradeInfo.emoji}
      </div>

      <div class="results-list">
  `;

  r.resultsData.forEach((item, idx) => {
    html += `
      <div class="result-item ${item.isCorrect ? 'correct' : 'incorrect'}">
        <h4>${idx + 1}. ${item.question}</h4>
        ${item.image ? `<div class="result-image"><img src="${item.image}" alt="iliustracija"></div>` : ''}
        <div class="options-list">
    `;

    item.options.forEach((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      let cls = item.correctAnswers.includes(i) ? 'correct-option' : 
                (item.userAnswers.includes(i) ? 'wrong-option' : '');

      html += `
        <div class="option-row ${cls}">
          <span class="option-letter">${letter}.</span>
          <span class="option-text">${opt}</span>
          ${item.userAnswers.includes(i) ? '<span class="user-mark">← tavo pasirinkimas</span>' : ''}
          ${item.correctAnswers.includes(i) ? '<span class="correct-mark">✓ teisingas</span>' : ''}
        </div>`;
    });

    html += `</div></div>`;
  });

  html += `
      </div>

      <div class="result-buttons">
        <button onclick="restartTest()" class="result-main-btn">
          Bandyk dar kartą
        </button>
        <button onclick="location.reload()" class="result-secondary-btn">
          Grįžti į testų sąrašą
        </button>
      </div>
    </div>
  `;

  document.getElementById('resultText').innerHTML = html;
}

function restartTest() {
  if (currentTest) {
    loadTest(currentTest.filename || currentTest.file || ''); // jei turi filename
  } else {
    location.reload();
  }
}
function selectAnswer(i) {
  answers[currentQuestion] = [i];

  if (currentQuestion < currentTest.questions.length - 1) {
    currentQuestion++;
  }

  showQuestion();
}