const timeDisplay = document.getElementById("time-display");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const recordBtn = document.getElementById("record-btn");
const resetBtn = document.getElementById("reset-btn");
const statusText = document.getElementById("status");
const sectionEls = {
  "Section B": document.getElementById("section-b"),
  "Section C": document.getElementById("section-c"),
  "Section A": document.getElementById("section-a"),
};
const totalEl = document.getElementById("total");

const SECTION_ORDER = ["Section B", "Section C", "Section A"];

let running = false;
let startTime = 0;
let accumulated = 0;
let rafId = null;
let splits = [];

function formatTime(ms) {
  const totalMs = Math.max(ms, 0);
  const minutes = Math.floor(totalMs / 60000)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor((totalMs % 60000) / 1000)
    .toString()
    .padStart(2, "0");
  const millis = Math.floor(totalMs % 1000)
    .toString()
    .padStart(3, "0");
  return `${minutes}:${seconds}.${millis}`;
}

function getElapsed() {
  if (!running) return accumulated;
  return accumulated + (performance.now() - startTime);
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(getElapsed());
  rafId = requestAnimationFrame(updateDisplay);
}

function startTimer() {
  if (running) return;
  running = true;
  startTime = performance.now();
  statusText.textContent = "计时中…";
  statusText.classList.remove("done");
  updateButtons();
  rafId = requestAnimationFrame(updateDisplay);
}

function pauseTimer() {
  if (!running) return;
  accumulated = getElapsed();
  running = false;
  cancelAnimationFrame(rafId);
  statusText.textContent = "已暂停，可继续或记录当前段";
  updateButtons();
  timeDisplay.textContent = formatTime(accumulated);
}

function resetTimer() {
  running = false;
  accumulated = 0;
  splits = [];
  cancelAnimationFrame(rafId);
  timeDisplay.textContent = "00:00.000";
  totalEl.textContent = "00:00.000";
  statusText.textContent = "等待开始计时…";
  statusText.classList.remove("done");
  Object.values(sectionEls).forEach((el) => {
    el.textContent = "--:--.---";
  });
  updateButtons();
}

function recordSection() {
  if (!running) {
    statusText.textContent = "需要先开始计时";
    return;
  }

  const nowElapsed = getElapsed();
  const lastCheckpoint = splits.reduce((sum, s) => sum + s, 0);
  const segment = nowElapsed - lastCheckpoint;
  const sectionName = SECTION_ORDER[splits.length];

  splits.push(segment);
  sectionEls[sectionName].textContent = formatTime(segment);
  totalEl.textContent = formatTime(nowElapsed);

  if (splits.length === SECTION_ORDER.length) {
    // stop automatically after third record
    accumulated = nowElapsed;
    running = false;
    cancelAnimationFrame(rafId);
    statusText.textContent = "三段记录完毕，计时已停止";
    statusText.classList.add("done");
  } else {
    statusText.textContent = `${sectionName} 已记录，继续下一段`;
  }

  updateButtons();
}

function updateButtons() {
  const allRecorded = splits.length === SECTION_ORDER.length;
  startBtn.disabled = running || allRecorded;
  pauseBtn.disabled = !running;
  recordBtn.disabled = !running || allRecorded;
  resetBtn.disabled = running;

  if (allRecorded) {
    recordBtn.textContent = "已完成";
  } else {
    recordBtn.textContent = `记录 ${SECTION_ORDER[splits.length] || "下一段"}`;
  }
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
recordBtn.addEventListener("click", recordSection);

updateButtons();
