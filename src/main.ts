import './style.css';
import html2canvas from 'html2canvas';

interface Subject { id: number; units: number; grade: number; }
let subjects: Subject[] = JSON.parse(localStorage.getItem('gwa-data') || '[]');

const container = document.getElementById('subject-container')!;
const gwaDisplay = document.getElementById('gwa-display')!;
const deansSection = document.getElementById('deans-section')!;

function save() { localStorage.setItem('gwa-data', JSON.stringify(subjects)); }

function render() {
  container.innerHTML = subjects.map((sub, i) => `
    <div class="flex gap-2">
      <input type="number" placeholder="Units" class="w-1/2 bg-[#262629] border border-[#ffffff1a] rounded p-2 text-white" value="${sub.units || ''}" onchange="update(${i}, 'units', this.value)">
      <input type="number" step="0.01" placeholder="Grade" class="w-1/2 bg-[#262629] border border-[#ffffff1a] rounded p-2 text-white" value="${sub.grade || ''}" onchange="update(${i}, 'grade', this.value)">
    </div>
  `).join('');
  calculate();
}

(window as any).update = (i: number, key: keyof Subject, val: string) => {
  (subjects[i] as any)[key] = parseFloat(val);
  save(); calculate();
};

function calculate() {
  const total = subjects.reduce((acc, s) => ({ p: acc.p + (s.units * s.grade), u: acc.u + s.units }), { p: 0, u: 0 });
  const gwa = total.u > 0 ? (total.p / total.u).toFixed(2) : "0.00";
  gwaDisplay.innerText = gwa;
  
  const isQualified = parseFloat(gwa) >= 85;
  deansSection.classList.toggle('hidden', !isQualified);
  document.getElementById('capture-card')?.classList.toggle('hidden', !isQualified);
  document.getElementById('download-btn')?.classList.toggle('hidden', !isQualified);
  updatePreview();
}

function updatePreview() {
  (document.getElementById('c-name') as HTMLElement).innerText = (document.getElementById('in-name') as HTMLInputElement).value || "Name";
  (document.getElementById('c-sch') as HTMLElement).innerText = (document.getElementById('in-school') as HTMLInputElement).value || "School";
  (document.getElementById('c-pro') as HTMLElement).innerText = (document.getElementById('in-prog') as HTMLInputElement).value || "Program";
  
  const showGwa = (document.getElementById('t-gwa') as HTMLInputElement).checked;
  const gwaEl = document.getElementById('c-gwa')!;
  
  if (showGwa) {
    gwaEl.innerText = gwaDisplay.innerText;
    gwaEl.style.fontSize = "3rem";
    gwaEl.style.color = "#ffffff";
    gwaEl.style.letterSpacing = "normal";
    gwaEl.style.textTransform = "none";
  } else {
    gwaEl.innerText = "HIDDEN";
    gwaEl.style.fontSize = "0.575rem"; // Smaller text
    gwaEl.style.color = "#4b5563";     // Grey color
    gwaEl.style.letterSpacing = "0.1em";
    gwaEl.style.textTransform = "uppercase";
  }

  document.getElementById('c-name')!.style.display = (document.getElementById('t-name') as HTMLInputElement).checked ? 'block' : 'none';
  document.getElementById('c-sch')!.style.display = (document.getElementById('t-sch') as HTMLInputElement).checked ? 'block' : 'none';
  document.getElementById('c-pro')!.style.display = (document.getElementById('t-pro') as HTMLInputElement).checked ? 'block' : 'none';
}
['in-name', 'in-school', 'in-prog', 't-name', 't-sch', 't-pro', 't-gwa'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', updatePreview);
});

document.getElementById('add-btn')?.addEventListener('click', () => { subjects.push({ id: Date.now(), units: 0, grade: 0 }); render(); });

document.getElementById('download-btn')?.addEventListener('click', async () => {
  const btn = document.getElementById('download-btn') as HTMLButtonElement;
  const btnText = document.getElementById('btn-text')!;
  const card = document.getElementById('capture-card')!;

  btn.disabled = true;
  btnText.innerText = "Generating...";
  
  const canvas = await html2canvas(card, { backgroundColor: null, scale: 2, useCORS: true });
  const link = document.createElement('a');
  link.download = 'deans-lister.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
  
  btn.disabled = false;
  btnText.innerText = "Download Image";
});

render();