# Urdu Typer Firefox Extension

![Screenshot](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Firefox](https://img.shields.io/badge/Firefox-WebExtension-orange.svg)

A comprehensive Firefox extension for typing in Urdu language on web pages. Type naturally in Urdu script across any website with an intuitive interface and powerful features.

## 📖 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

**Urdu Typer** is a Firefox browser extension designed to enable Urdu language typing on the web. Whether you're composing emails, writing social media posts, or creating content, this extension provides a seamless Urdu typing experience directly in your browser.

## ✨ Features

### Core Features
- **Native Urdu Typing**: Type Urdu script directly on any website
- **Intuitive Interface**: Clean, user-friendly popup design
- **Font Support**: Multiple Urdu font styles (Nastaleeq, Naskh, etc.)
- **Word Prediction**: Smart suggestions for common Urdu words
- **Clipboard Integration**: Easy copy/paste of Urdu text

### Technical Features
- **Manifest V3**: Modern Firefox extension standards
- **Responsive Design**: Works on desktop and mobile Firefox
- **Lightweight**: Minimal impact on browser performance
- **Cross-Platform**: Works on Windows, Mac, and Linux

## 🚀 Installation

### From Source
1. Clone this repository or download the source files
2. Open Firefox and navigate to `about:extensions`
3. Enable **Developer Mode** (toggle switch in the top right)
4. Click **Load Temporary Add-on**
5. Select the `manifest.json` file from the project directory

### From Firefox Add-ons
(Coming Soon - will be published to Mozilla Add-ons Store)

## 📚 Usage

### Basic Typing
1. Click the **Urdu Typer** icon in your Firefox toolbar
2. The popup will appear with Urdu keyboard interface
3. Click Urdu characters to type in any text field on the webpage
4. Use the **Copy** button to copy typed text

### Settings & Options
1. Right-click the extension icon and select **Options**
2. Configure your preferred settings:
   - Font style selection
   - Text size adjustment
   - Keyboard layout preferences
3. Save changes and close the options page

### Shortcuts
- **Ctrl+Shift+U** (Windows/Linux) / **Cmd+Shift+U** (Mac): Toggle Urdu typing mode
- **Esc**: Close the extension popup

## 🗂️ Project Structure

```
/Urdu-Typer-Firefox/
├── manifest.json          # Extension configuration
├── icons/
│   ├── 16.png            # 16px icon
│   ├── 48.png            # 48px icon  
│   └── 128.png           # 128px icon
├── popup/
│   ├── popup.html        # Popup UI structure
│   ├── popup.css         # Popup styling
│   └── popup.js          # Popup functionality
├── options/
│   ├── options.html      # Options page structure
│   ├── options.css       # Options page styling
│   └── options.js        # Options page logic
├── src/
│   ├── content.js        # Content script
│   ├── dictionary.js     # Urdu word dictionary
│   ├── rules.js          # Typing rules and patterns
│   └── wordlist.js       # Common Urdu words list
├── README.md              # Project documentation
├── LICENSE               # MIT License
└── .gitignore            # Git ignore rules
```

## 🛠️ Technology Stack

- **HTML5** - Structure and markup
- **CSS3** - Styling and responsive design
- **JavaScript (ES6+)** - Logic and interactivity
- **Mozilla WebExtension API** - Firefox integration
- **Manifest V3** - Latest extension standards

## 📈 Roadmap

### Planned Features
- [ ] **On-screen keyboard** - Visual Urdu keyboard interface
- [ ] **Font customization** - Multiple Nastaleeq and Naskh fonts
- [ ] **Roman Urdu conversion** - Type in Roman, convert to Urdu script
- [ ] **Word prediction** - AI-powered suggestions
- [ ] **Cloud sync** - Save preferences and history
- [ ] **Website whitelist** - Enable/disable on specific sites
- [ ] **Dark mode** - Support for dark themes
- [ ] **Mobile optimization** - Better experience on Firefox Android

### Future Enhancements
- Translation integration
- Multiple language support
- Advanced text formatting
- User dictionary import/export

## 🤝 Contributing

We welcome contributions! Please see the contributing guidelines:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your changes** (`git commit -m 'Add some AmazingFeature'`)
4. **Push to the branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### Development Setup
```bash
# Clone the repo
git clone https://github.com/Mahnoor-fatima249/urdu-typer-extension.git

# Install dependencies (if any)
# Load in Firefox as described in Installation section

# Make your changes and test
# Submit pull request
```

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 Mahnoor-fatima249

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 📞 Contact

- **GitHub**: [@Mahnoor-fatima249](https://github.com/Mahnoor-fatima249)
- **Repository**: [urdu-typer-extension](https://github.com/Mahnoor-fatima249/urdu-typer-extension)
- **Issues**: [Report bugs](https://github.com/Mahnoor-fatima249/urdu-typer-extension/issues)

---

**Made with ❤️ for the Urdu computing community**

*Help us spread Urdu computing on the web!*