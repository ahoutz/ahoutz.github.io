'use strict';

function calculateMonetaryGrade(scores, transferMidterm = false) {
  const quizzes = scores.quizzes || [];
  if (!Array.isArray(quizzes) || !quizzes.length) return null;
  const pieces = quizzes.map(score => ({score, maximum:5, weight:30 / quizzes.length}));
  pieces.push({score:scores.professionalism, maximum:10, weight:10},
    {score:scores.midterm, maximum:100, weight:transferMidterm ? 0 : 30},
    {score:scores.project, maximum:100, weight:transferMidterm ? 60 : 30});
  let earned = 0, weight = 0;
  for (const piece of pieces) {
    const {score, maximum, weight:categoryWeight} = piece;
    if (!categoryWeight || score === null || score === undefined) continue;
    if (!Number.isFinite(score) || score < 0 || score > maximum) return null;
    earned += score / maximum * categoryWeight;
    weight += categoryWeight;
  }
  if (!weight) return null;
  const unroundedGrade = 100 * earned / weight;
  // Absorb floating-point noise at exact hundredths before rounding upward.
  const grade = Math.max(0, Math.ceil(unroundedGrade * 100 - 1e-8) / 100);
  const scale = [[93,'A'],[90,'A−'],[87,'B+'],[83,'B'],[80,'B−'],[77,'C+'],[73,'C'],[70,'C−'],[67,'D+'],[63,'D'],[60,'D−'],[-Infinity,'F']];
  return {grade, unroundedGrade, letter:scale.find(([minimum]) => grade >= minimum)[1], weight};
}

function initializeMonetaryCalculator() {
  const root = document.getElementById('monetary-grade-calculator');
  if (!root) return;
  const quizFields = root.querySelector('[data-quiz-fields]');
  const transfer = root.querySelector('[data-grade-transfer]');
  const result = root.querySelector('[data-grade-result]');
  const note = root.querySelector('[data-grade-note]');
  const storageNote = root.querySelector('[data-storage-note]');
  const removeQuiz = root.querySelector('[data-remove-quiz]');
  const storageKey = 'ahoutz-monetary-spring-2027-grades-v3';
  const quizInputs = () => [...quizFields.querySelectorAll('input')];
  const assessmentInputs = [...root.querySelectorAll('.grade-fields [data-grade-score]')];
  const allInputs = () => [...quizInputs(), ...assessmentInputs];
  let storageAvailable = true;

  function addQuiz() {
    const number = quizInputs().length + 1;
    const label = document.createElement('label');
    label.className = 'grade-field';
    label.htmlFor = 'grade-quiz-' + number;
    const title = document.createElement('span');
    title.textContent = 'Quiz ' + number;
    const wrapper = document.createElement('span');
    wrapper.className = 'grade-input';
    const input = document.createElement('input');
    Object.assign(input, {id:label.htmlFor, type:'number', min:'0', max:'5', step:'any', inputMode:'decimal', placeholder:'—', autocomplete:'off'});
    input.dataset.gradeScore = 'quiz-' + number;
    const denominator = document.createElement('span');
    denominator.className = 'grade-denom';
    denominator.textContent = '/ 5';
    wrapper.append(input, denominator);
    label.append(title, wrapper);
    quizFields.append(label);
    return input;
  }
  try {
    const current = localStorage.getItem(storageKey);
    const saved = JSON.parse(current || localStorage.getItem('ahoutz-monetary-spring-2027-grades-v2') || 'null');
    // Remove the former slots for weeks 6, 7, 9, and 16 when migrating the default list.
    if (!current && Array.isArray(saved?.quizzes) && saved.quizzes.length === 15) {
      saved.quizzes = saved.quizzes.filter((_, index) => ![5, 6, 8, 14].includes(index));
    }
    if (saved && typeof saved === 'object') {
      if (Array.isArray(saved.quizzes) && saved.quizzes.length > 0 && saved.quizzes.length <= 100) {
        quizFields.replaceChildren();
        saved.quizzes.forEach(value => {
          const input = addQuiz();
          if (typeof value === 'string' && (value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 5))) input.value = value;
        });
      }
      assessmentInputs.forEach(input => {
        const value = saved[input.dataset.gradeScore];
        if (typeof value === 'string' && (value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= Number(input.max)))) input.value = value;
      });
      transfer.checked = saved.transfer === true;
    }
  } catch { storageAvailable = false; }

  function save() {
    if (!storageAvailable) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({quizzes:quizInputs().map(input => input.value), ...Object.fromEntries(assessmentInputs.map(input => [input.dataset.gradeScore, input.value])), transfer:transfer.checked}));
    } catch { storageAvailable = false; }
  }
  function update() {
    const midterm = root.querySelector('[data-grade-score="midterm"]');
    midterm.disabled = transfer.checked;
    root.querySelector('[data-project-weight]').textContent = transfer.checked ? '60%' : '30%';
    root.querySelector('[data-grade-label]').textContent = 'Current grade';
    removeQuiz.disabled = quizInputs().length <= 1;
    storageNote.textContent = storageAvailable ? 'Saved in this browser.' : 'Browser storage is unavailable; entries will not be saved.';
    const active = allInputs().filter(input => !input.disabled);
    if (active.some(input => !input.validity.valid)) {
      result.textContent = '—';
      note.textContent = 'Check the points earned against each item’s possible points.';
      return;
    }
    const value = input => input.disabled || input.value.trim() === '' ? null : input.valueAsNumber;
    const scores = {quizzes:quizInputs().map(value), ...Object.fromEntries(assessmentInputs.map(input => [input.dataset.gradeScore, value(input)]))};
    const answer = calculateMonetaryGrade(scores, transfer.checked);
    if (!answer) {
      result.textContent = '—';
      note.textContent = 'Enter at least one graded score.';
    } else {
      result.textContent = answer.grade.toFixed(2) + '% (' + answer.letter + ')';
      const complete = Math.abs(answer.weight - 100) < 1e-8;
      root.querySelector('[data-grade-label]').textContent = complete ? 'Estimated final grade' : 'Current grade';
      note.textContent = complete ? 'All weighted work included.' : 'Based on graded work representing ' + Number(answer.weight.toFixed(2)) + '% of the course. Blank scores are excluded.';
    }
  }
  root.addEventListener('input', () => {save(); update();});
  root.addEventListener('change', () => {save(); update();});
  root.querySelector('[data-add-quiz]').addEventListener('click', () => {addQuiz().focus(); save(); update();});
  removeQuiz.addEventListener('click', () => {
    if (quizInputs().length > 1) {quizFields.lastElementChild.remove(); save(); update();}
  });
  root.querySelector('[data-grade-reset]').addEventListener('click', () => {
    allInputs().forEach(input => {input.value = '';});
    transfer.checked = false;
    save();
    update();
  });
  update();
}

function initializeWeeklyReadings() {
  const readings = [...document.querySelectorAll('.readings-disclosure')];
  if (!readings.length) return;
  const mobile = window.matchMedia('(max-width: 700px)');
  const update = () => readings.forEach(details => {details.open = !mobile.matches;});
  update();
  mobile.addEventListener('change', update);
}

if (typeof document !== 'undefined') {
  initializeMonetaryCalculator();
  initializeWeeklyReadings();
}
if (typeof module !== 'undefined' && module.exports) module.exports = {calculateMonetaryGrade};
