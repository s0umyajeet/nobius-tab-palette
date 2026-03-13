let backdrop, palette, input, results, allTabs = [], selectedIndex = 0;
let hints = [];
let hintInput = "";

// Unified listener for all commands
browser.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggle-palette") {
    if (backdrop) { removePalette(); return; }
    allTabs = msg.tabs;
    createPalette();
  } else if (msg.action === "toggle-hints") {
    toggleHintMode();
  }
});

function removePalette() {
  if (backdrop) { backdrop.remove(); backdrop = null; palette = null; }
  window.removeEventListener('keydown', handleKeys);
}

function createPalette() {
  backdrop = document.createElement('div');
  backdrop.className = 'tab-palette-backdrop';
  palette = document.createElement('div');
  palette.id = 'tab-palette-root';
  palette.innerHTML = `
    <input type="text" id="tab-palette-input" placeholder="Search tabs..." autocomplete="off">
    <div id="tab-palette-results"></div>
  `;
  backdrop.appendChild(palette);
  document.body.appendChild(backdrop);
  
  input = document.getElementById('tab-palette-input');
  results = document.getElementById('tab-palette-results');
  input.focus();
  input.oninput = () => render(input.value);
  window.addEventListener('keydown', handleKeys);
  render("");
}

function render(query) {
  const filtered = allTabs.filter(t => t.title.toLowerCase().includes(query.toLowerCase())).slice(0, 10);
  results.innerHTML = filtered.map((t, i) => `
    <div class="tab-item ${i === selectedIndex ? 'selected' : ''}" data-id="${t.id}">
      <img src="${t.favIconUrl || ''}">
      <span class="tab-name">${t.title}</span>
    </div>
  `).join('');
}

function handleKeys(e) {
  const items = document.querySelectorAll('.tab-item');
  if (e.key === 'ArrowDown') {
    selectedIndex = (selectedIndex + 1) % items.length;
    render(input.value);
    document.querySelector('.tab-item.selected')?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'ArrowUp') {
    selectedIndex = (selectedIndex - 1 + items.length) % items.length;
    render(input.value);
    document.querySelector('.tab-item.selected')?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    const selected = items[selectedIndex];
    if (selected) {
      browser.runtime.sendMessage({ action: "switch", tabId: parseInt(selected.dataset.id) });
      removePalette();
    }
  } else if (e.key === 'Escape') {
    removePalette();
  }
}

// --- HINT MODE LOGIC ---

function isVisible(el) {
  const rect = el.getBoundingClientRect();
  return (rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth && rect.width > 0 && rect.height > 0);
}

function generateHintStrings(count) {
  const chars = "ASDFGHKL"; // Best home row keys
  let strings = [];
  for (let i = 0; i < count; i++) {
    let str = "";
    let n = i;
    do { str = chars[n % chars.length] + str; n = Math.floor(n / chars.length); } while (n > 0);
    strings.push(str);
  }
  return strings;
}

function toggleHintMode() {
  if (document.querySelectorAll('.custom-hint-label').length > 0) { removeHints(); return; }

  const clickables = Array.from(document.querySelectorAll('a, button, input, select, textarea, [role="button"], [onclick]')).filter(isVisible);
  const hintStrings = generateHintStrings(clickables.length);
  
  hints = clickables.map((el, i) => ({ element: el, label: hintStrings[i] }));

  hints.forEach(h => {
    const rect = h.element.getBoundingClientRect();
    const label = document.createElement('div');
    label.className = 'custom-hint-label';
    label.textContent = h.label;
    label.style.top = (rect.top + window.scrollY) + 'px';
    label.style.left = (rect.left + window.scrollX) + 'px';
    document.body.appendChild(label);
  });

  window.addEventListener('keydown', handleHintKey);
}

function handleHintKey(e) {
  if (e.key === "Escape") { removeHints(); return; }
  if (e.key.length !== 1) return;
  
  e.preventDefault();
  e.stopPropagation();
  hintInput += e.key.toUpperCase();
  
  const matches = hints.filter(h => h.label.startsWith(hintInput));
  
  if (matches.length === 1 && matches[0].label === hintInput) {
    matches[0].element.click();
    if (["INPUT", "TEXTAREA"].includes(matches[0].element.tagName)) matches[0].element.focus();
    removeHints();
  } else if (matches.length === 0) {
    removeHints();
  }
}

function removeHints() {
  document.querySelectorAll('.custom-hint-label').forEach(el => el.remove());
  window.removeEventListener('keydown', handleHintKey);
  hintInput = "";
  hints = [];
}