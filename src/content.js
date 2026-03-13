// new state variable for the backdrop
let backdrop, palette, input, results, allTabs = [], selectedIndex = 0;

browser.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggle") {
    if (backdrop) { removePalette(); return; } // close if open
    allTabs = msg.tabs;
    createPalette();
  }
});

function removePalette() {
  if (backdrop) { backdrop.remove(); backdrop = null; palette = null; }
  window.removeEventListener('keydown', handleKeys);
}

function createPalette() {
  // 1. Create the full-screen backdrop layer
  backdrop = document.createElement('div');
  backdrop.className = 'tab-palette-backdrop';

  // 2. Create the palette content modal
  palette = document.createElement('div');
  palette.id = 'tab-palette-root';
  palette.innerHTML = `
    <input type="text" id="tab-palette-input" placeholder="Search tabs..." autocomplete="off">
    <div id="tab-palette-results"></div>
  `;
  
  // 3. Assemble: Palette goes inside the backdrop
  backdrop.appendChild(palette);
  
  // 4. Add the finished backdrop (with palette) to the page
  document.body.appendChild(backdrop);
  
  // Cache inner elements for logic
  input = document.getElementById('tab-palette-input');
  results = document.getElementById('tab-palette-results');
  input.focus();

  // Re-attach listeners
  input.oninput = () => render(input.value);
  
  window.addEventListener('keydown', handleKeys);
  render("");
}

function render(query) {
  // Logic remains the same, but targets inner results container
  const filtered = allTabs.filter(t => t.title.toLowerCase().includes(query.toLowerCase())).slice(0, 10);
  results.innerHTML = filtered.map((t, i) => `
    <div class="tab-item ${i === selectedIndex ? 'selected' : ''}" data-id="${t.id}">
      <img src="${t.favIconUrl || ''}">
      <span class="tab-name">${t.title}</span>
    </div>
  `).join('');
}

function handleKeys(e) {
  // Logic remains the same for arrow keys and Enter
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