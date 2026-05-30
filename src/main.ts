import './style.css';

interface Subject {
  id: number;
  units: number;
  grade: number;
}

let subjects: Subject[] = [{ id: Date.now(), units: 0, grade: 0 }];

const container = document.getElementById('subject-container')!;
const addBtn = document.getElementById('add-btn')!;
const gwaDisplay = document.getElementById('gwa-display')!;

function render() {
  container.innerHTML = subjects.map((sub, index) => `
    <div class="flex gap-2 items-center">
      <input type="number" placeholder="Units" class="units-input w-1/3 p-2 border rounded" data-index="${index}" value="${sub.units || ''}">
      <input type="number" step="0.01" placeholder="Grade" class="grade-input w-1/3 p-2 border rounded" data-index="${index}" value="${sub.grade || ''}">
      <button class="remove-btn text-red-500 font-bold px-2" data-index="${index}">✕</button>
    </div>
  `).join('');
  calculateGWA();
}

function calculateGWA() {
  const totalPoints = subjects.reduce((sum, s) => sum + (s.units * s.grade), 0);
  const totalUnits = subjects.reduce((sum, s) => sum + s.units, 0);
  gwaDisplay.innerText = totalUnits > 0 ? (totalPoints / totalUnits).toFixed(2) : "0.00";
}

// Event Delegation for inputs
container.addEventListener('input', (e) => {
  const target = e.target as HTMLInputElement;
  const index = parseInt(target.dataset.index!);
  const value = parseFloat(target.value) || 0;

  if (target.classList.contains('units-input')) subjects[index].units = value;
  if (target.classList.contains('grade-input')) subjects[index].grade = value;
  calculateGWA();
});

// Remove button
container.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).classList.contains('remove-btn')) {
    const index = parseInt((e.target as HTMLElement).dataset.index!);
    subjects.splice(index, 1);
    render();
  }
});

addBtn.addEventListener('click', () => {
  subjects.push({ id: Date.now(), units: 0, grade: 0 });
  render();
});

render();