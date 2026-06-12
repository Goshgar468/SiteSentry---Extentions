<div align="center">

# 🛡️ SiteSentry Extension

**Automatic URL Threat Scanning for Chrome**

[![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![Chrome](https://img.shields.io/badge/Chrome-Ready-00f5a0?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.google.com/chrome/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)

<br/>

> SiteSentry watches the pages you visit, analyzes URLs in the background, and warns you when something looks dangerous.

</div>

---

## ✨ What It Does

- 🔎 Scans every loaded page automatically
- 🚦 Shows safe, suspicious, or dangerous verdicts at a glance
- 🧠 Uses the same threat scoring logic as the web app
- 📣 Injects a warning banner on suspicious and dangerous pages
- 🕒 Caches recent results to keep navigation fast
- 📊 Shows live loading state while analysis is in progress

---

## 🧩 How It Works

| Step | Behavior |
|---|---|
| 1 | The extension detects when a tab finishes loading |
| 2 | The background worker sends the URL to the SiteSentry API |
| 3 | The API aggregates threat intelligence and returns a verdict |
| 4 | The badge updates to match the result |
| 5 | The popup displays the scan status and detailed score |

---

## 📁 Files

| File | Purpose |
|---|---|
| `background.js` | Watches tab updates, calls the API, manages badge state, injects alerts |
| `content.js` | Supports page-level behavior on loaded sites |
| `popup.html` | Extension popup UI and styling |
| `popup.js` | Popup rendering logic and live loading state |
| `manifest.json` | Chrome Manifest V3 configuration |

---

## 🚀 Local Setup

### Prerequisites

- Google Chrome or Chromium-based browser
- SiteSentry backend running locally or deployed

### Install Unpacked Extension

```bash
cd sitesentry-extension
```

1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `sitesentry-extension/` folder
5. Browse to a site and wait for the scan result

---

## ⚙️ Configuration

The extension uses the API base defined in the source files.

| File | Setting |
|---|---|
| `popup.js` | `API_BASE` for the popup analysis link |
| `background.js` | `API_BASE` for scan requests |

If you deploy the backend elsewhere, update those values before loading the extension.

---

## 🛡️ Status Indicators

| Badge / State | Meaning |
|---|---|
| `✓` | Safe page |
| `?` | Suspicious page |
| `!` | Dangerous page |
| Loading bar | Scan is currently in progress |

---

## 🧪 Testing Checklist

- Open a normal HTTPS site and verify the safe badge appears
- Open a suspicious or blocked URL and verify the warning banner appears
- Refresh a page and confirm the popup shows loading while the scan is running
- Open the popup on a previously scanned page and confirm the stored result is shown
- Confirm internal browser URLs are ignored

---

## 🔐 Permissions

| Permission | Why It Is Needed |
|---|---|
| `activeTab` | Read the current active tab URL |
| `scripting` | Inject warning UI into suspicious pages |
| `tabs` | Track tab updates and current tab state |
| `storage` | Cache scan results and scanning state |
| `host_permissions: <all_urls>` | Scan user-visited URLs |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Extension | Chrome Manifest V3 |
| Runtime | JavaScript |
| Storage | `chrome.storage.local` |
| UI | HTML, CSS |

---

<div align="center">

Built to help you spot risky links before they bite.

</div>
