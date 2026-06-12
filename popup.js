const API_BASE = 'https://site-sentry-tau.vercel.app'; // change to Vercel URL in production

async function render() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;

  const content = document.getElementById('content');

  // Check if scan is in progress
  const scanState = await chrome.storage.local.get(`scanning_${tab.id}`);
  const isScanning = scanState[`scanning_${tab.id}`];

  if (isScanning) {
    showLoading(content);
    // Poll every 800ms until done
    const interval = setInterval(async () => {
      const state = await chrome.storage.local.get(`scanning_${tab.id}`);
      if (!state[`scanning_${tab.id}`]) {
        clearInterval(interval);
        const stored = await chrome.storage.local.get(`result_${tab.id}`);
        const result = stored[`result_${tab.id}`];
        if (result) showResult(content, result, tab.url);
        else content.innerHTML = '<div class="scanning">Scan failed. Reload page.</div>';
      }
    }, 800);
    return;
  }

  const stored = await chrome.storage.local.get(`result_${tab.id}`);
  const result = stored[`result_${tab.id}`];

  if (!result) {
    content.innerHTML = '<div class="scanning">No scan data yet.<br>Reload the page to scan.</div>';
    return;
  }

  showResult(content, result, tab.url);
}

function showLoading(content) {
  content.innerHTML = `
    <div class="scanning">
      <div class="progress-wrap">
        <div class="progress-bar"></div>
      </div>
      <div style="margin-top:10px;font-size:12px;">Analyzing URL...</div>
    </div>
  `;
}

function showResult(content, result, url) {
  const score = result.threat_score;
  const verdict = result.verdict;
  const color = verdict === 'danger' ? '#ff4757' : verdict === 'warn' ? '#ffa502' : '#00f5a0';

  const sourceNames = {
    google_safe_browsing: 'Google Safe Browsing',
    urlscan: 'URLScan.io',
    virustotal: 'VirusTotal',
    urlhaus: 'URLhaus',
    alienvault: 'AlienVault OTX'
  };

  const sourcesHTML = Object.entries(result.sources || {}).map(([key, val]) => `
    <div class="source-row">
      <span class="source-name">${sourceNames[key] || key}</span>
      <span>
        <span class="status-dot dot-${val.status || 'unknown'}"></span>
        <span class="${val.status || 'unknown'}" style="font-size:10px;font-weight:700;">
          ${(val.status || 'unknown').toUpperCase()}
        </span>
      </span>
    </div>
  `).join('');

  content.innerHTML = `
    <div class="url-text">${url}</div>
    <div class="score-wrap">
      <div class="score-row">
        <span class="score-num ${verdict}" style="color:${color}">${score}%</span>
        <span class="verdict-badge ${verdict}">${verdict.toUpperCase()}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${score}%;background:${color}"></div>
      </div>
    </div>
    <div class="sources">${sourcesHTML}</div>
    <button class="open-btn" onclick="window.open('${API_BASE.replace('8000', '5500')}?url='+encodeURIComponent('${url}'))">
      Open full analysis →
    </button>
  `;
}

render();
