'use strict';

function calculateMonetaryGrade(scores, transferMidterm = false) {
  const weights = {quizzes:30, professionalism:10, midterm:transferMidterm ? 0 : 30, project:transferMidterm ? 60 : 30};
  let earned = 0, weight = 0;
  for (const [key, categoryWeight] of Object.entries(weights)) {
    const score = scores[key];
    if (!categoryWeight || score === null || score === undefined) continue;
    if (!Number.isFinite(score) || score < 0 || score > 100) return null;
    earned += score * categoryWeight;
    weight += categoryWeight;
  }
  if (!weight) return null;
  const grade = earned / weight;
  const scale = [[93,'A'],[90,'A−'],[87,'B+'],[83,'B'],[80,'B−'],[77,'C+'],[73,'C'],[70,'C−'],[67,'D+'],[63,'D'],[60,'D−'],[-Infinity,'F']];
  return {grade, letter:scale.find(([minimum]) => grade >= minimum)[1], weight};
}

function initializeMonetaryCalculator() {
  const root = document.getElementById('monetary-grade-calculator');
  if (!root) return;
  const inputs = [...root.querySelectorAll('[data-grade-score]')];
  const transfer = root.querySelector('[data-grade-transfer]');
  const result = root.querySelector('[data-grade-result]');
  const note = root.querySelector('[data-grade-note]');
  const storageNote = root.querySelector('[data-storage-note]');
  const storageKey = 'ahoutz-monetary-spring-2027-grades-v1';
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object') {
      inputs.forEach(input => {
        const value = saved[input.dataset.gradeScore];
        if (typeof value === 'string' && (value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 100))) input.value = value;
      });
      transfer.checked = saved.transfer === true;
    }
  } catch { storageAvailable = false; }

  function save() {
    if (!storageAvailable) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({...Object.fromEntries(inputs.map(input => [input.dataset.gradeScore, input.value])), transfer:transfer.checked}));
    } catch { storageAvailable = false; }
  }
  function update() {
    const midterm = root.querySelector('[data-grade-score="midterm"]');
    midterm.disabled = transfer.checked;
    root.querySelector('[data-project-weight]').textContent = transfer.checked ? '60%' : '30%';
    root.querySelector('[data-grade-label]').textContent = 'Current grade';
    const active = inputs.filter(input => !input.disabled);
    if (active.some(input => !input.validity.valid)) {
      result.textContent = '—';
      note.textContent = 'Enter a percentage between 0 and 100 for each graded category.';
      return;
    }
    const scores = Object.fromEntries(inputs.map(input => [input.dataset.gradeScore, input.disabled || input.value.trim() === '' ? null : input.valueAsNumber]));
    const answer = calculateMonetaryGrade(scores, transfer.checked);
    if (!answer) {
      result.textContent = '—';
      note.textContent = 'Enter at least one graded category.';
    } else {
      // Truncate display only. Letter cutoffs always use the full result.
      const display = (Math.floor(answer.grade * 100) / 100).toFixed(2);
      result.textContent = display + '% (' + answer.letter + ')';
      root.querySelector('[data-grade-label]').textContent = answer.weight === 100 ? 'Estimated final grade' : 'Current grade';
      note.textContent = answer.weight === 100 ? 'All weighted categories included.' : 'Based on graded categories representing ' + answer.weight + '% of the course. Remaining categories are excluded.';
    }
    storageNote.textContent = storageAvailable ? 'Saved in this browser.' : 'Browser storage is unavailable; entries will not be saved.';
  }
  root.addEventListener('input', () => {save(); update();});
  root.addEventListener('change', () => {save(); update();});
  root.querySelector('[data-grade-reset]').addEventListener('click', () => {
    inputs.forEach(input => {input.value = '';});
    transfer.checked = false;
    try {localStorage.removeItem(storageKey);} catch {storageAvailable = false;}
    update();
  });
  update();
}

if (typeof document !== 'undefined') initializeMonetaryCalculator();
if (typeof module !== 'undefined' && module.exports) module.exports = {calculateMonetaryGrade};
