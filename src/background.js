let tabHistory = [];

// Track when a tab becomes active
browser.tabs.onActivated.addListener(activeInfo => {
  tabHistory = [activeInfo.tabId, ...tabHistory.filter(id => id !== activeInfo.tabId)];
});

// Clean up when a tab is closed
browser.tabs.onRemoved.addListener(tabId => {
  tabHistory = tabHistory.filter(id => id !== tabId);
});

// Listen for the keyboard shortcut and tell the content script to open
browser.commands.onCommand.addListener((command) => {
  if (command === "open-palette") {
    browser.tabs.query({ currentWindow: true }).then(tabs => {
      // Sort tabs by recency
      const sortedTabs = tabs.sort((a, b) => {
        let indexA = tabHistory.indexOf(a.id);
        let indexB = tabHistory.indexOf(b.id);
        if (indexA === -1) indexA = 999;
        if (indexB === -1) indexB = 999;
        return indexA - indexB;
      });

      // Send the sorted tabs to the active page
      browser.tabs.query({ active: true, currentWindow: true }).then(activeTabs => {
        browser.tabs.sendMessage(activeTabs[0].id, { 
          action: "toggle", 
          tabs: sortedTabs 
        });
      });
    });
  }
});

// Handle the "Switch" request from the UI
browser.runtime.onMessage.addListener((message) => {
  if (message.action === "switch") {
    browser.tabs.update(message.tabId, { active: true });
  }
});