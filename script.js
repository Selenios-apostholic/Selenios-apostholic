// Catholic Crusades Crossword Game
const GRID_SIZE = 10;

const clues = {
  across: [
    {
      number: 1,
      row: 0,
      col: 0,
      dir: 'across',
      answer: 'HOLY',
      clue: 'Sacred land sought by Crusaders (4)',
      info: 'The Holy Land (Palestine) was the primary goal of the Crusades, considered sacred by Christians.'
    },
    {
      number: 2,
      row: 2,
      col: 0,
      dir: 'across',
      answer: 'POPE',
      clue: 'Urban II called the First Crusade (4)',
      info: 'Pope Urban II preached the First Crusade at the Council of Clermont in 1095.'
    },
    {
      number: 3,
      row: 4,
      col: 0,
      dir: 'across',
      answer: 'FAITH',
      clue: 'What drove Crusaders to fight (5)',
      info: 'Deep faith and promise of salvation motivated the Crusaders.'
    },
    {
      number: 4,
      row: 6,
      col: 0,
      dir: 'across',
      answer: 'SWORD',
      clue: "Crusader knight's weapon (5)",
      info: 'Swords symbolized holy warfare, often engraved with crosses.'
    },
    {
      number: 5,
      row: 8,
      col: 0,
      dir: 'across',
      answer: 'JERUSALEM',
      clue: 'Holy city captured in First Crusade (8)',
      info: 'Jerusalem was captured by Crusaders in 1099 during the First Crusade.'
    }
  ],
  down: [
    {
      number: 1,
      row: 0,
      col: 5,
      dir: 'down',
      answer: 'CROSS',
      clue: 'Symbol of the Crusaders (5)',
      info: 'The cross was the emblem of the Crusaders, with "Deus vult!" as battle cry.'
    },
    {
      number: 6,
      row: 0,
      col: 0,
      dir: 'down',
      answer: 'HPFSJ',
      clue: 'Letters from across words forming "HPFSJ" (5)',
      info: 'First letters: Holy, Pope, Faith, Sword, Jerusalem - remembering key concepts.'
    }
  ]
};

let answersGrid = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(null));
let cellNumbers = {};
let userGrid = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(''));
let currentRow = 0;
let currentCol = 0;
let direction = 'across';
let timerInterval;
let timeElapsed = 0;
let score = 0;
let totalWords = clues.across.length + clues.down.length;
let completedWords = new Set();
let gameStarted = false;

// Initialize the game
function initCrossword() {
  populateAnswersGrid();
  generateGrid();
  populateClues();
  setupEventListeners();
  updateScore();
  document.getElementById('total-questions').textContent = totalWords;
  document.getElementById('final-total').textContent = totalWords;
}

// Populate answersGrid from clues
function populateAnswersGrid() {
  clues.across.forEach(clue => {
    for (let k = 0; k < clue.answer.length; k++) {
      const r = clue.row;
      const c = clue.col + k;
      if (c < GRID_SIZE) {
        answersGrid[r][c] = clue.answer[k].toUpperCase();
      }
    }
    const key = `${clue.row},${clue.col}`;
    if (!cellNumbers[key]) cellNumbers[key] = clue.number;
  });
  clues.down.forEach(clue => {
    for (let k = 0; k < clue.answer.length; k++) {
      const r = clue.row + k;
      const c = clue.col;
      if (r < GRID_SIZE) {
        answersGrid[r][c] = clue.answer[k].toUpperCase();
      }
    }
    const key = `${clue.row},${clue.col}`;
    if (!cellNumbers[key]) cellNumbers[key] = clue.number;
  });
}

// Generate crossword grid HTML
function generateGrid() {
  const grid = document.getElementById('crossword-grid');
  grid.innerHTML = '';
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      const cell = document.createElement('div');
      cell.className = 'crossword-cell';
      cell.dataset.row = i;
      cell.dataset.col = j;
      
      if (answersGrid[i][j] === null) {
        cell.classList.add('blocked');
        cell.tabIndex = -1;
      } else {
        cell.tabIndex = 0;
        cell.contentEditable = true;
        cell.spellcheck = false;
      }
      
      // Add cell number
      const key = `${i},${j}`;
      if (cellNumbers[key]) {
        const numSpan = document.createElement('span');
        numSpan.className = 'cell-number';
        numSpan.textContent = cellNumbers[key];
        cell.appendChild(numSpan);
      }
      
      cell.addEventListener('click', () => selectCell(i, j));
      cell.addEventListener('focus', () => selectCell(i, j));
      
      if (!cell.classList.contains('blocked')) {
        cell.addEventListener('input', handleInput);
        cell.addEventListener('keydown', handleKeydown);
      }
      
      grid.appendChild(cell);
    }
  }
}

// Select a cell
function selectCell(row, col) {
  document.querySelectorAll('.crossword-cell.selected').forEach(el => {
    el.classList.remove('selected');
  });
  
  const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
  if (cell && !cell.classList.contains('blocked')) {
    cell.classList.add('selected');
    cell.focus();
    currentRow = row;
    currentCol = col;
    
    if (!gameStarted) {
      startTimer();
      gameStarted = true;
    }
  }
}

// Handle input
function handleInput(e) {
  const cell = e.target;
  let letter = cell.innerText.trim().toUpperCase();
  if (letter.length > 1) letter = letter.slice(0,1);
  if (!letter.match(/[A-Z]/)) {
    cell.innerText = '';
    return;
  }
  cell.innerText = letter;
  cell.classList.add('filled');
  moveInDirection(1);
}

// Handle keydown
function handleKeydown(e) {
  if (e.key === 'Backspace') {
    e.target.innerText = '';
    e.target.classList.remove('filled');
    moveInDirection(-1);
    e.preventDefault();
    return;
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Enter'].includes(e.key)) {
    e.preventDefault();
  }
  const key = e.key.toLowerCase();
  if (key === 'tab') {
    moveInDirection(1);
  } else if (key === 'enter') {
    toggleDirection();
  } else if (key === 'arrowleft') {
    moveRelative(0, -1);
  } else if (key === 'arrowright') {
    moveRelative(0, 1);
  } else if (key === 'arrowup') {
    moveRelative(-1, 0);
  } else if (key === 'arrowdown') {
    moveRelative(1, 0);
  }
}

// Move functions
function moveInDirection(step) {
  const dr = direction === 'down' ? step : 0;
  const dc = direction === 'across' ? step : 0;
  moveRelative(dr, dc);
}

function moveRelative(dr, dc) {
  let nr = currentRow + dr;
  let nc = currentCol + dc;
  while (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE && answersGrid[nr][nc] === null) {
    nr += dr;
    nc += dc;
  }
  if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE && answersGrid[nr][nc] !== null) {
    selectCell(nr, nc);
  }
}

function toggleDirection() {
  direction = direction === 'across' ? 'down' : 'across';
}

// Check answers
function checkAnswers() {
  document.querySelectorAll('.crossword-cell').forEach(cell => {
    cell.classList.remove('correct', 'incorrect');
  });
  
  let allCorrect = true;
  [...clues.across, ...clues.down].forEach(clue => {
    const isCorrect = validateWord(clue);
    highlightWord(clue, isCorrect ? 'correct' : 'incorrect');
    if (isCorrect && !completedWords.has(`${clue.number}-${clue.dir}`)) {
      completedWords.add(`${clue.number}-${clue.dir}`);
      addCompletedWord(clue);
    }
    if (!isCorrect) allCorrect = false;
  });
  
  score = completedWords.size;
  updateScore();
  
  if (allCorrect && score === totalWords) {
    clearInterval(timerInterval);
    showResults();
  }
}

function validateWord(clue) {
  for (let k = 0; k < clue.answer.length; k++) {
    const r = clue.dir === 'down' ? clue.row + k : clue.row;
    const c = clue.dir === 'across' ? clue.col + k : clue.col;
    const cell = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
    if (!cell || cell.innerText.trim().toUpperCase() !== clue.answer[k].toUpperCase()) {
      return false;
    }
  }
  return true;
}

function highlightWord(clue, className) {
  for (let k = 0; k < clue.answer.length; k++) {
    const r = clue.dir === 'down' ? clue.row + k : clue.row;
    const c = clue.dir === 'across' ? clue.col + k : clue.col;
    const cell = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
    if (cell) cell.classList.add(className);
  }
}

function addCompletedWord(clue) {
  const container = document.getElementById('completed-words');
  const div = document.createElement('div');
  div.className = 'completed-word';
  div.textContent = clue.answer;
  div.onclick = () => showWordInfo(clue);
  container.appendChild(div);
}

function showWordInfo(clue) {
  document.getElementById('hint-text').innerHTML = `<strong>${clue.answer}</strong><br><br>${clue.info}`;
  document.getElementById('hint-modal').style.display = 'block';
}

function getHint() {
  const incomplete = [...clues.across, ...clues.down].filter(clue => !completedWords.has(`${clue.number}-${clue.dir}`));
  if (incomplete.length === 0) return;
  const clue = incomplete[Math.floor(Math.random() * incomplete.length)];
  document.getElementById('hint-text').textContent = `Hint for ${clue.dir.toUpperCase()} ${clue.number}: Starts with "${clue.answer[0]}"`;
  document.getElementById('hint-modal').style.display = 'block';
}

function resetGame() {
  location.reload();
}

function startTimer() {
  timerInterval = setInterval(() => {
    timeElapsed++;
    updateTimer();
  }, 1000);
}

function updateTimer() {
  const mins = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
  const secs = (timeElapsed % 60).toString().padStart(2, '0');
  document.getElementById('timer').textContent = `${mins}:${secs}`;
}

function updateScore() {
  document.getElementById('score').textContent = score;
}

function showResults() {
  document.getElementById('final-time').textContent = document.getElementById('timer').textContent;
  document.getElementById('final-score').textContent = score;
  document.getElementById('results-modal').style.display = 'block';
}

function populateClues() {
  const across = document.getElementById('across-clues');
  const down = document.getElementById('down-clues');
  across.innerHTML = clues.across.map(clue => 
    `<li onclick="selectCell(${clue.row}, ${clue.col}); direction='across';">${clue.number}. ${clue.answer.length} ${clue.clue}</li>`
  ).join('');
  down.innerHTML = clues.down.map(clue => 
    `<li onclick="selectCell(${clue.row}, ${clue.col}); direction='down';">${clue.number}. ${clue.answer.length} ${clue.clue}</li>`
  ).join('');
}

function setupEventListeners() {
  document.getElementById('check-answers').onclick = checkAnswers;
  document.getElementById('hint-btn').onclick = getHint;
  document.getElementById('reset-btn').onclick = resetGame;
  
  document.querySelectorAll('.close, .modal').forEach(el => {
    el.onclick = (e) => {
      if (e.target.classList.contains('close') || e.target.classList.contains('modal')) {
        e.target.closest('.modal').style.display = 'none';
      }
    };
  });
}

document.addEventListener('DOMContentLoaded', initCrossword);