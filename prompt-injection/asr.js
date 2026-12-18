'use strict';
const form = document.getElementById('asr');
const {hits, total} = form.elements;
const result = form.querySelector('output');
const percent = new Intl.NumberFormat('en', {minimumFractionDigits: 1, maximumFractionDigits: 1});

function updateRate() {
  const n = total.valueAsNumber;
  const k = hits.valueAsNumber;
  hits.max = total.validity.valid ? String(n) : '1000000000';
  if (!total.validity.valid || !hits.validity.valid) {
    result.value = 'Use whole numbers. Enter a positive total and a case count between zero and that total.';
    return;
  }
  result.value = `${k} ÷ ${n} × 100 = ${percent.format(100 * k / n)}%`;
}

form.addEventListener('input', updateRate);
form.addEventListener('reset', () => requestAnimationFrame(updateRate));
form.addEventListener('submit', event => event.preventDefault());
updateRate();
