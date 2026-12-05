let pinBuffer = '';
let storedPin = localStorage.getItem('charity_pin');

function showPinScreen(setup = false) {
  pinBuffer = '';
  updatePinDots();
  
  const noticeEl = document.getElementById('pinNotice');
  const errEl = document.getElementById('pinErr');
  const titleEl = document.getElementById('pinTitle');
  const screenEl = document.getElementById('pinScreen');
  const appEl = document.getElementById('app');

  if (titleEl) titleEl.textContent = setup ? 'Set a 4-digit PIN' : 'Enter PIN';
  
  // Show the warning notice ONLY when setting a new PIN
  if (noticeEl) {
    if (setup) noticeEl.classList.remove('hidden');
    else noticeEl.classList.add('hidden');
  }

  // Clear the wrong pin error
  if (errEl) errEl.textContent = '';

  if (screenEl) {
    screenEl.dataset.setup = setup ? '1' : '0';
    screenEl.classList.remove('hidden');
  }
  if (appEl) appEl.classList.add('hidden');
}
function hidePinScreen() {
  const screenEl = document.getElementById('pinScreen');
  if (screenEl) screenEl.classList.add('hidden');
  
  const appEl = document.getElementById('app');
  if (appEl) appEl.classList.remove('hidden');
}

function updatePinDots() {
  document.querySelectorAll('.pin-dot').forEach((d, i) => {
    d.classList.toggle('filled', i < pinBuffer.length);
  });
}

function refreshPinUI() {
  storedPin = localStorage.getItem('charity_pin');
  const status = document.getElementById('pinStatus');
  const removeBtn = document.getElementById('removePinBtn');
  if (status && removeBtn) {
    if (storedPin) {
      status.textContent = 'PIN is set. The app will ask for it on launch.';
      removeBtn.classList.remove('hidden');
    } else {
      status.textContent = 'PIN is not set. Set a 4-digit PIN to lock the app.';
      removeBtn.classList.add('hidden');
    }
  }
}

function bindPin() {
   document.getElementById('pinKeypad').addEventListener('click', e => {
    const btn = e.target.closest('.pin-key');
    if (!btn) return;
    const k = btn.dataset.k;
    const isSetup = document.getElementById('pinScreen').dataset.setup === '1';
    const errEl = document.getElementById('pinErr');

    if (k === 'clear') {
      pinBuffer = pinBuffer.slice(0, -1);
    } else if (k === 'ok') {
      if (pinBuffer.length !== 4) return;

      if (isSetup) {
        localStorage.setItem('charity_pin', pinBuffer);
        pinBuffer = '';
        hidePinScreen();
        sessionStorage.setItem('charity_unlocked', '1');
        refreshPinUI();
      } else if (pinBuffer === storedPin) {
        pinBuffer = '';
        hidePinScreen();
        sessionStorage.setItem('charity_unlocked', '1');
      } else {
        if (errEl) errEl.textContent = 'Wrong PIN';
        pinBuffer = '';
      }
    } else if (pinBuffer.length < 4) {
      pinBuffer += k;
      // Clear the wrong pin error once they start typing again
      if (errEl && !isSetup) errEl.textContent = '';
    }
    updatePinDots();
  });
  }

  const lockBtn = document.getElementById('lockBtn');
  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      if (!storedPin) {
        alert('Set a PIN in Settings first.');
        return;
      }
      sessionStorage.removeItem('charity_unlocked');
      showPinScreen(false);
    });
  }

  const setPinBtn = document.getElementById('setPinBtn');
  if (setPinBtn) {
    setPinBtn.addEventListener('click', () => {
      document.getElementById('settingsModal').classList.remove('show');
      showPinScreen(true);
    });
  }

  const removePinBtn = document.getElementById('removePinBtn');
  if (removePinBtn) {
    removePinBtn.addEventListener('click', () => {
      if (confirm('Remove PIN lock?')) {
        localStorage.removeItem('charity_pin');
        refreshPinUI();
      }
    });
  }
