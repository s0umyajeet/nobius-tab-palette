async function init() {
  const tabs = await browser.tabs.query({ currentWindow: true });
  const searchInput = document.getElementById('search');
  const resultsDiv = document.getElementById('results');
  let selectedIndex = 0;
  let filteredTabs = tabs;

  function render() {
    resultsDiv.innerHTML = '';
    filteredTabs.forEach((tab, i) => {
      const div = document.createElement('div');
      div.className = 'result' + (i === selectedIndex ? ' selected' : '');
      div.textContent = tab.title;
      div.onclick = () => {
        browser.tabs.update(tab.id, { active: true });
        window.close();
      };
      resultsDiv.appendChild(div);
    });
  }

  searchInput.oninput = () => {
    const query = searchInput.value.toLowerCase();
    filteredTabs = tabs.filter(t => 
      t.title.toLowerCase().includes(query) || 
      t.url.toLowerCase().includes(query)
    );
    selectedIndex = 0;
    render();
  };

  window.onkeydown = (e) => {
    if (e.key === 'ArrowDown') {
      selectedIndex = (selectedIndex + 1) % filteredTabs.length;
      render();
    } else if (e.key === 'ArrowUp') {
      selectedIndex = (selectedIndex - 1 + filteredTabs.length) % filteredTabs.length;
      render();
    } else if (e.key === 'Enter' && filteredTabs[selectedIndex]) {
      browser.tabs.update(filteredTabs[selectedIndex].id, { active: true });
      window.close();
    }
  };
  render();
}
init();