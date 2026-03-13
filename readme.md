# Nobius(no-bs) Tab Palette for Firefox

A lightweight, keyboard-driven Command Palette for Firefox, inspired by the VS Code Ctrl + P experience. Switch between dozens of tabs instantly without touching your mouse.

![screenshot example](assets/image.png)


## Features

    ⚡ Instant Navigation: Press Alt + Shift + P to open the palette from any webpage.

    🧠 Recency-Based Sorting: The most recently used (MRU) tabs appear at the top of the list automatically.

    🔍 Smart Search: Filter through open tabs by title or URL.

    💎 Modern UI: A centered, glassmorphic interface with background blur, rounded corners, and favicon support.

    🔒 Privacy First: Unlike many "Quick Open" extensions, this one requires zero access to your data or browsing history. It runs 100% locally with minimal permissions.

## Installation (Manual Loading)

Since this is a custom, privacy-focused extension, you can load it directly into Firefox without using the Add-ons Store:

    Clone/Download this repository to your local machine.

    Open Firefox and type about:debugging in the address bar.

    Click on "This Firefox" in the left-hand sidebar.

    Click the "Load Temporary Add-on..." button.

    Navigate to your folder and select the manifest.json file.

    Note: Firefox removes temporary extensions when you close the browser. To keep it permanently, you can use Firefox Developer Edition or sign the .zip through the Mozilla Add-on Developer Hub.

## Shortcuts

    --------------------------------------
    |    Action      |  	Shortcut     |
    --------------------------------------
    | Open Palette   |	Alt + Shift + P  |
    | Navigate List  |	↑ / ↓ Arrow Keys |
    | Switch to Tab  |	Enter            |
    | Close Palette  |	Esc              |
    --------------------------------------

## Project Structure

    manifest.json - Extension configuration and permissions.

    background.js - Tracks tab recency and handles keyboard commands.

    content.js - Injects the UI into the active webpage.

    style.css - Modern, VS-Code inspired styling (Glassmorphism).
## Customization
Want to change the colors or the shortcut?

    Shortcut: Edit the commands section in manifest.json.

    UI/Colors: Modify the CSS variables in style.css.

## License

This project is open-source and available under the MIT [License](LICENSE).