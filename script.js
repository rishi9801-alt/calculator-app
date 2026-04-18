let display = document.getElementById("display");
let historyList = document.getElementById("historyList");


// =======================
// Button handling
// =======================
document.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value) append(value);

    if (action === "clear") clearDisplay();
    if (action === "delete") deleteLast();
    if (action === "calculate") calculate();
    if (action === "clearHistory") clearHistory();
  });
});


// =======================
// Append value (with protection)
// =======================
function append(value) {
  let lastChar = display.value.slice(-1);

  // Prevent double operators
  if ("+-*/".includes(lastChar) && "+-*/".includes(value)) {
    return;
  }

  display.value += value;
}


// =======================
// Clear display
// =======================
function clearDisplay() {
  display.value = "";
}


// =======================
// Delete last character
// =======================
function deleteLast() {
  display.value = display.value.slice(0, -1);
}


// =======================
// Safe evaluation
// =======================
function safeEvaluate(expression) {
  expression = expression.replace(/×/g, "*").replace(/÷/g, "/");

  if (!/^[0-9+\-*/.() ]+$/.test(expression)) {
    throw "Invalid Expression";
  }

  return Function('"use strict"; return (' + expression + ')')();
}


// =======================
// Calculate result
// =======================
function calculate() {
  try {
    let expression = display.value;
    if (!expression) return;

    let result = safeEvaluate(expression);

    if (!isFinite(result)) {
      display.value = "Error";
      return;
    }

    addToHistory(expression + " = " + result);
    display.value = result;

  } catch {
    display.value = "Error";
  }
}


// =======================
// Add to history
// =======================
function addToHistory(item) {
  let history = JSON.parse(localStorage.getItem("calcHistory")) || [];

  history.unshift(item);

  if (history.length > 20) history.pop();

  localStorage.setItem("calcHistory", JSON.stringify(history));

  renderHistory();
}


// =======================
// Render history
// =======================
function renderHistory() {
  let history = JSON.parse(localStorage.getItem("calcHistory")) || [];

  historyList.innerHTML = "";

  history.forEach(item => {
    let li = document.createElement("li");
    li.textContent = item;

    // Click history to reuse
    li.addEventListener("click", () => {
      display.value = item.split("=")[0].trim();
    });

    historyList.appendChild(li);
  });
}


// =======================
// Load history on start
// =======================
renderHistory();


// =======================
// Keyboard input (FINAL CLEAN)
// =======================
document.addEventListener("keydown", function(event) {
  let key = event.key;

  // Numbers
  if (!isNaN(key)) {
    append(key);
  }

  // Operators
  else if (["+","-","*","/"].includes(key)) {
    append(key);
  }

  // Decimal
  else if (key === ".") {
    append(".");
  }

  // Enter = calculate
  else if (key === "Enter") {
    event.preventDefault();
    calculate();
  }

  // Backspace
  else if (key === "Backspace") {
    deleteLast();
  }

  // Escape
  else if (key === "Escape") {
    clearDisplay();
  }

});
function clearHistory() {
  if (confirm("Clear all history?")) {
    localStorage.removeItem("calcHistory");
    renderHistory();
  }
}
