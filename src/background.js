let tabHistory = [];

browser.tabs.onActivated.addListener(activeInfo => {
  tabHistory = [activeInfo.tabId, ...tabHistory.filter(id => id !== activeInfo.tabId)];
});

browser.tabs.onRemoved.addListener(tabId => {
  tabHistory = tabHistory.filter(id => id !== tabId);
});

// Single listener to rule them all
browser.commands.onCommand.addListener((command) => {
  browser.tabs.query({ active: true, currentWindow: true }).then(activeTabs => {
    if (!activeTabs.length) return;
    const activeTabId = activeTabs[0].id;

    if (command === "open-palette") {
      browser.tabs.query({ currentWindow: true }).then(tabs => {
        const sortedTabs = tabs.sort((a, b) => {
          let indexA = tabHistory.indexOf(a.id);
          let indexB = tabHistory.indexOf(b.id);
          if (indexA === -1) indexA = 999;
          if (indexB === -1) indexB = 999;
          return indexA - indexB;
        });
        // We use "toggle-palette" consistently now
        browser.tabs.sendMessage(activeTabId, { action: "toggle-palette", tabs: sortedTabs });
      });
    } else if (command === "hint-mode") {
      browser.tabs.sendMessage(activeTabId, { action: "toggle-hints" });
    }
  });
});

browser.runtime.onMessage.addListener((message) => {
  if (message.action === "switch") {
    browser.tabs.update(message.tabId, { active: true });
  }
});