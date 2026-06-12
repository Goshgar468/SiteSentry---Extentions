const API_BASE = 'https://site-sentry-tau.vercel.app'; // change to Vercel URL in production

const CACHE_TTL = 1000 * 60 * 10; // 10 minutes
const cache = new Map();

async function analyzeUrl(url, tabId) {
  if (!url ||
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('about:') ||
    url.startsWith('moz-extension://') ||
    url.startsWith('brave://')) {
    return null;
  }

  // Mark as scanning
  await chrome.storage.local.set({ [`scanning_${tabId}`]: true });
  // Clear old result so popup doesn't show stale data
  await chrome.storage.local.remove(`result_${tabId}`);

  // Check cache — but only use if verdict is danger or warn (don't cache safe over danger)
  const cached = cache.get(url);
  if (cached && Date.now() - cached.time < CACHE_TTL) {
    await chrome.storage.local.set({ [`result_${tabId}`]: cached.data });
    await chrome.storage.local.remove(`scanning_${tabId}`);
    return cached.data;
  }

  try {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    if (!res.ok) {
      await chrome.storage.local.remove(`scanning_${tabId}`);
      return null;
    }

    const data = await res.json();

    // Only cache if result is definitive (not all unknown)
    const allUnknown = Object.values(data.sources || {}).every(s => s.status === 'unknown');
    if (!allUnknown) {
      cache.set(url, { data, time: Date.now() });
    }

    await chrome.storage.local.set({ [`result_${tabId}`]: data });
    await chrome.storage.local.remove(`scanning_${tabId}`);
    return data;

  } catch {
    await chrome.storage.local.remove(`scanning_${tabId}`);
    return null;
  }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return;
  if (
    tab.url.startsWith('chrome://') ||
    tab.url.startsWith('chrome-extension://') ||
    tab.url.startsWith('about:') ||
    tab.url.startsWith('moz-extension://') ||
    tab.url.startsWith('brave://')
  ) return;

  const result = await analyzeUrl(tab.url, tabId);
  if (!result) return;

  const verdict = result.verdict;
  if (verdict === 'danger') {
    chrome.action.setBadgeText({ text: '!', tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#ff4757', tabId });
  } else if (verdict === 'warn') {
    chrome.action.setBadgeText({ text: '?', tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#ffa502', tabId });
  } else {
    chrome.action.setBadgeText({ text: '✓', tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#00f5a0', tabId });
  }

  if (verdict === 'danger' || verdict === 'warn') {
    chrome.scripting.executeScript({
      target: { tabId },
      func: showNotification,
      args: [result.threat_score, verdict]
    });
  }
});

function showNotification(score, verdict) {
  const existing = document.getElementById('sitesentry-notification');
  if (existing) existing.remove();

  const colors = {
    danger: { bg: '#ff4757', border: '#ff6b81', icon: '⚠' },
    warn:   { bg: '#ffa502', border: '#ffbe57', icon: '⚡' }
  };
  const c = colors[verdict];

  const style = document.createElement('style');
  style.textContent = `
    @keyframes sitesentry-slide-in {
      from { transform: translateX(120%); opacity: 0; }
      to   { transform: translateX(0);    opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.id = 'sitesentry-notification';
  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-size:18px;">${c.icon}</span>
      <div>
        <div style="font-weight:700;font-size:13px;">SiteSentry Warning</div>
        <div style="font-size:12px;opacity:0.9;">
          Threat score: ${score}% — ${verdict === 'danger' ? 'Dangerous site detected' : 'Suspicious site detected'}
        </div>
      </div>
      <button id="sitesentry-close" style="margin-left:auto;background:none;border:none;color:white;cursor:pointer;font-size:16px;padding:0 4px;">✕</button>
    </div>
  `;
  Object.assign(el.style, {
    position:     'fixed',
    top:          '16px',
    right:        '16px',
    zIndex:       '2147483647',
    background:   c.bg,
    border:       `1px solid ${c.border}`,
    borderRadius: '10px',
    padding:      '12px 16px',
    color:        'white',
    fontFamily:   'system-ui, sans-serif',
    boxShadow:    '0 4px 20px rgba(0,0,0,0.3)',
    minWidth:     '280px',
    maxWidth:     '340px',
    animation:    'sitesentry-slide-in 0.3s ease'
  });

  document.body.appendChild(el);
  document.getElementById('sitesentry-close').addEventListener('click', () => el.remove());

  if (verdict === 'warn') setTimeout(() => el && el.remove(), 8000);
}
