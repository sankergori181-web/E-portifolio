// -------------------------------------------------------------
// TYPING EFFECT
// -------------------------------------------------------------
const words = ["AIML Student", "Python Developer", "Problem Solver", "Tech Enthusiast"];
let wordIdx = 0;
let charIdx = 0;
let isDeleting = false;
const typingTextEl = document.getElementById("typing-text");

function typeEffect() {
  if (!typingTextEl) return;
  const currentWord = words[wordIdx];
  
  if (isDeleting) {
    typingTextEl.textContent = currentWord.substring(0, charIdx - 1);
    charIdx--;
  } else {
    typingTextEl.textContent = currentWord.substring(0, charIdx + 1);
    charIdx++;
  }

  let speed = isDeleting ? 50 : 100;

  if (!isDeleting && charIdx === currentWord.length) {
    speed = 1500; // Pause at full word
    isDeleting = true;
  } else if (isDeleting && charIdx === 0) {
    isDeleting = false;
    wordIdx = (wordIdx + 1) % words.length;
    speed = 500; // Pause before typing next word
  }

  setTimeout(typeEffect, speed);
}

// -------------------------------------------------------------
// MOBILE MENU TOGGLE
// -------------------------------------------------------------
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("nav-menu");

if (hamburger && navMenu) {
  hamburger.addEventListener("click", () => {
    navMenu.classList.toggle("open");
    hamburger.querySelector("i").classList.toggle("fa-bars");
    hamburger.querySelector("i").classList.toggle("fa-xmark");
  });

  // Close menu on nav link click
  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      hamburger.querySelector("i").classList.add("fa-bars");
      hamburger.querySelector("i").classList.remove("fa-xmark");
    });
  });
}

// -------------------------------------------------------------
// SCROLL TRACKING & ACTIVE LINKS & SKILL FILL ANIMATIONS
// -------------------------------------------------------------
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-link");
const skillFills = document.querySelectorAll(".skill-bar-fill");

const observerOptions = {
  root: null,
  threshold: 0.2,
  rootMargin: "0px"
};

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const activeId = entry.target.getAttribute("id");
      
      // Update active nav link
      navLinks.forEach(link => {
        if (link.getAttribute("href") === `#${activeId}`) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });

      // Animate skill bars when Skills section is visible
      if (activeId === "skills") {
        skillFills.forEach(fill => {
          const percent = fill.getAttribute("data-percentage");
          fill.style.width = percent;
        });
      }
    }
  });
}, observerOptions);

sections.forEach(section => {
  sectionObserver.observe(section);
});

// -------------------------------------------------------------
// PROJECTS TAB FILTERING
// -------------------------------------------------------------
function switchTab(category) {
  // Update active button state
  const tabBtns = document.querySelectorAll(".project-tab-btn");
  tabBtns.forEach(btn => {
    if (btn.getAttribute("onclick").includes(category)) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Filter cards
  const projectCards = document.querySelectorAll(".project-card");
  projectCards.forEach(card => {
    const cardCat = card.getAttribute("data-category");
    if (category === "all" || cardCat === category) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

// -------------------------------------------------------------
// INTERACTIVE LAB #1: SUDOKU SOLVER WITH BACKTRACKING VISUALS
// -------------------------------------------------------------
const sudokuGridEl = document.getElementById("sudokuGrid");
let isSolvingSudoku = false;
let shouldStopSudoku = false;

// 9x9 default test puzzle
const initialSudoku = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

// Build grid input boxes
function initializeSudokuGrid() {
  if (!sudokuGridEl) return;
  sudokuGridEl.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 1;
      input.className = "sudoku-cell";
      input.id = `sudoku-cell-${r}-${c}`;
      
      // Allow only numbers 1-9
      input.addEventListener("input", (e) => {
        const value = e.target.value;
        if (!/^[1-9]$/.test(value)) {
          e.target.value = "";
        } else {
          e.target.classList.add("user-input");
        }
      });
      
      const val = initialSudoku[r][c];
      if (val !== 0) {
        input.value = val;
        input.disabled = false;
      }
      
      sudokuGridEl.appendChild(input);
    }
  }
}

// Helper to get grid values as 2D array
function getSudokuBoardState() {
  const board = [];
  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      const cell = document.getElementById(`sudoku-cell-${r}-${c}`);
      const val = cell.value;
      row.push(val === "" ? 0 : parseInt(val));
    }
    board.push(row);
  }
  return board;
}

// Reset grid back to default test case
function resetSudokuGrid() {
  shouldStopSudoku = true;
  isSolvingSudoku = false;
  initializeSudokuGrid();
}

// Clear grid entirely for manual entry
function clearSudokuGrid() {
  shouldStopSudoku = true;
  isSolvingSudoku = false;
  if (!sudokuGridEl) return;
  const cells = sudokuGridEl.querySelectorAll(".sudoku-cell");
  cells.forEach(cell => {
    cell.value = "";
    cell.disabled = false;
    cell.className = "sudoku-cell";
  });
}

// Constraint validation: check if cell placing is valid
function isSudokuSafe(board, row, col, num) {
  // Check row
  for (let x = 0; x < 9; x++) {
    if (x !== col && board[row][x] === num) return false;
  }
  // Check column
  for (let x = 0; x < 9; x++) {
    if (x !== row && board[x][col] === num) return false;
  }
  // Check 3x3 box
  let startRow = row - row % 3, startCol = col - col % 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if ((i + startRow !== row || j + startCol !== col) && board[i + startRow][j + startCol] === num) {
        return false;
      }
    }
  }
  return true;
}

// Get visualizer speed
const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
if (speedSlider && speedValue) {
  speedSlider.addEventListener("input", (e) => {
    speedValue.textContent = `${e.target.value}ms`;
  });
}

function getDelay() {
  return speedSlider ? parseInt(speedSlider.value) : 40;
}

// Async solver for step-by-step display
async function solveSudokuVisual(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (shouldStopSudoku) return false;
      
      if (board[row][col] === 0) {
        const cellEl = document.getElementById(`sudoku-cell-${row}-${col}`);
        
        for (let num = 1; num <= 9; num++) {
          if (shouldStopSudoku) return false;

          if (isSudokuSafe(board, row, col, num)) {
            board[row][col] = num;
            cellEl.value = num;
            cellEl.className = "sudoku-cell solving";
            
            // Visual wait delay
            await new Promise(resolve => setTimeout(resolve, getDelay()));
            
            if (await solveSudokuVisual(board)) {
              cellEl.className = "sudoku-cell correct";
              return true;
            }
            
            // Backtrack
            board[row][col] = 0;
            cellEl.value = "";
            cellEl.className = "sudoku-cell invalid";
            await new Promise(resolve => setTimeout(resolve, getDelay() / 2));
            cellEl.className = "sudoku-cell";
          }
        }
        return false; // Backtrack trigger
      }
    }
  }
  return true;
}

// Fast instant solver without visual delays
function solveSudokuInstant(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isSudokuSafe(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudokuInstant(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// Solve visual trigger
async function startSudokuSolving() {
  if (isSolvingSudoku) return;
  
  // Clean classes
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const el = document.getElementById(`sudoku-cell-${r}-${c}`);
      el.className = el.value !== "" ? "sudoku-cell user-input" : "sudoku-cell";
    }
  }

  const board = getSudokuBoardState();
  
  // Validate input rules beforehand
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val !== 0 && !isSudokuSafe(board, r, c, val)) {
        const el = document.getElementById(`sudoku-cell-${r}-${c}`);
        el.classList.add("invalid");
        alert(`Invalid entry detected at row ${r + 1}, col ${c + 1}`);
        return;
      }
    }
  }

  isSolvingSudoku = true;
  shouldStopSudoku = false;
  
  const solved = await solveSudokuVisual(board);
  isSolvingSudoku = false;
  
  if (solved) {
    // Add success glow
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        document.getElementById(`sudoku-cell-${r}-${c}`).className = "sudoku-cell correct";
      }
    }
  }
}

// Solve instantly trigger
function solveInstant() {
  shouldStopSudoku = true;
  isSolvingSudoku = false;
  
  const board = getSudokuBoardState();
  
  // Validate pre-input rules
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val !== 0 && !isSudokuSafe(board, r, c, val)) {
        const el = document.getElementById(`sudoku-cell-${r}-${c}`);
        el.classList.add("invalid");
        alert(`Invalid entry detected at row ${r + 1}, col ${c + 1}`);
        return;
      }
    }
  }

  if (solveSudokuInstant(board)) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = document.getElementById(`sudoku-cell-${r}-${c}`);
        cell.value = board[r][c];
        cell.className = "sudoku-cell correct";
      }
    }
  } else {
    alert("No solution exists for the current grid state!");
  }
}

// -------------------------------------------------------------
// INTERACTIVE LAB #2: 2D CANVAS DRAWING GRAPHICS BOARD
// -------------------------------------------------------------
const canvas = document.getElementById("paintCanvas");
let ctx = null;
let isDrawing = false;
let currentTool = "pencil";
let currentColor = "#06b6d4";
let currentBrushSize = 4;
let startX = 0;
let startY = 0;
let canvasSnapshot = null;

function setupCanvas() {
  if (!canvas) return;
  ctx = canvas.getContext("2d");
  
  // Make canvas fill the parent wrapper
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  
  // Event listeners for desktop mouse
  canvas.addEventListener("mousedown", startDrawing);
  canvas.addEventListener("mousemove", draw);
  canvas.addEventListener("mouseup", stopDrawing);
  canvas.addEventListener("mouseleave", stopDrawing);

  // Event listeners for mobile touch
  canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
  canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
  canvas.addEventListener("touchend", handleTouchEnd, { passive: false });
}

function resizeCanvas() {
  if (!canvas) return;
  // Get parent dimensions
  const rect = canvas.parentElement.getBoundingClientRect();
  
  // Store dynamic painting context state
  const tempImgData = ctx ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;
  const oldWidth = canvas.width;
  const oldHeight = canvas.height;

  canvas.width = rect.width;
  canvas.height = rect.height;

  // Restore drawing state
  if (ctx) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (tempImgData) {
      ctx.putImageData(tempImgData, 0, 0);
    }
  }
}

function startDrawing(e) {
  if (!canvas || !ctx) return;
  isDrawing = true;
  
  const bounds = canvas.getBoundingClientRect();
  startX = e.clientX - bounds.left;
  startY = e.clientY - bounds.top;

  ctx.beginPath();
  ctx.strokeStyle = currentColor;
  ctx.lineWidth = currentBrushSize;

  if (currentTool === "pencil") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX, startY);
    ctx.stroke();
  } else {
    // Save state for shape guidelines preview
    canvasSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }
}

function draw(e) {
  if (!isDrawing || !canvas || !ctx) return;

  const bounds = canvas.getBoundingClientRect();
  const currentX = e.clientX - bounds.left;
  const currentY = e.clientY - bounds.top;

  if (currentTool === "pencil") {
    ctx.lineTo(currentX, currentY);
    ctx.stroke();
  } else {
    // Shapes rendering (Restoring state to avoid infinite duplicates when dragging)
    ctx.putImageData(canvasSnapshot, 0, 0);
    ctx.beginPath();
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentBrushSize;

    if (currentTool === "line") {
      ctx.moveTo(startX, startY);
      ctx.lineTo(currentX, currentY);
      ctx.stroke();
    } else if (currentTool === "rect") {
      const w = currentX - startX;
      const h = currentY - startY;
      ctx.strokeRect(startX, startY, w, h);
    } else if (currentTool === "circle") {
      const radius = Math.sqrt(Math.pow(currentX - startX, 2) + Math.pow(currentY - startY, 2));
      ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }
}

function stopDrawing() {
  isDrawing = false;
  ctx.beginPath();
}

// Touch Handling Helpers
function getTouchPos(touchEvent) {
  const rect = canvas.getBoundingClientRect();
  const touch = touchEvent.touches[0];
  return {
    x: touch.clientX - rect.left,
    y: touch.clientY - rect.top
  };
}

function handleTouchStart(e) {
  if (e.target === canvas) e.preventDefault();
  const pos = getTouchPos(e);
  
  isDrawing = true;
  startX = pos.x;
  startY = pos.y;
  
  ctx.beginPath();
  ctx.strokeStyle = currentColor;
  ctx.lineWidth = currentBrushSize;

  if (currentTool === "pencil") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX, startY);
    ctx.stroke();
  } else {
    canvasSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  }
}

function handleTouchMove(e) {
  if (e.target === canvas) e.preventDefault();
  if (!isDrawing) return;
  
  const pos = getTouchPos(e);
  const currentX = pos.x;
  const currentY = pos.y;

  if (currentTool === "pencil") {
    ctx.lineTo(currentX, currentY);
    ctx.stroke();
  } else {
    ctx.putImageData(canvasSnapshot, 0, 0);
    ctx.beginPath();
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentBrushSize;

    if (currentTool === "line") {
      ctx.moveTo(startX, startY);
      ctx.lineTo(currentX, currentY);
      ctx.stroke();
    } else if (currentTool === "rect") {
      ctx.strokeRect(startX, startY, currentX - startX, currentY - startY);
    } else if (currentTool === "circle") {
      const r = Math.sqrt(Math.pow(currentX - startX, 2) + Math.pow(currentY - startY, 2));
      ctx.arc(startX, startY, r, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }
}

function handleTouchEnd(e) {
  if (e.target === canvas) e.preventDefault();
  stopDrawing();
}

// Toolbar controls
function setTool(tool) {
  currentTool = tool;
  document.querySelectorAll(".tool-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  document.getElementById(`tool-${tool}`).classList.add("active");
}

function setColor(color, btnEl) {
  currentColor = color;
  document.querySelectorAll(".color-picker-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  btnEl.classList.add("active");
}

function setBrushSize(size) {
  currentBrushSize = size;
  const sizeValueEl = document.getElementById("brushValue");
  if (sizeValueEl) {
    sizeValueEl.textContent = `${size}px`;
  }
}

function clearCanvas() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// -------------------------------------------------------------
// CONTACT FORM SUBMISSION
// -------------------------------------------------------------
function handleContactSubmit(e) {
  e.preventDefault();
  
  const name = document.getElementById("form-name").value;
  const email = document.getElementById("form-email").value;
  const message = document.getElementById("form-message").value;
  const statusEl = document.getElementById("formStatus");

  if (!statusEl) return;

  statusEl.className = "form-status";
  statusEl.style.display = "none";

  if (name.trim() === "" || email.trim() === "" || message.trim() === "") {
    statusEl.textContent = "Please fill in all required fields.";
    statusEl.classList.add("error");
    return;
  }

  // Simulate contact submit message
  statusEl.textContent = "Thank you! Your message was submitted successfully. I will get back to you shortly.";
  statusEl.classList.add("success");
  
  // Clear fields
  document.getElementById("contactForm").reset();

  setTimeout(() => {
    statusEl.style.display = "none";
    statusEl.className = "form-status";
  }, 6000);
}

// -------------------------------------------------------------
// INITIALIZER CALLS
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  typeEffect();
  initializeSudokuGrid();
  setupCanvas();
});
