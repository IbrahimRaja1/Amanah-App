function checkBackupNotice() {
  const lastBackup = localStorage.getItem('last_backup_date');
  const notice = document.getElementById('backupNotice');
  
  if (!notice) return;

  // If they have transactions but have never backed up
  if (!lastBackup) {
    // Optional: Only show if they have data
    db.transactions.count().then(count => {
      if (count > 0) notice.classList.remove('hidden');
    });
    return;
  }

  // If they have backed up, check if it's been more than 7 days
  const lastDate = new Date(lastBackup);
  const today = new Date();
  const diffTime = Math.abs(today - lastDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays >= 7) {
    notice.classList.remove('hidden');
  } else {
    notice.classList.add('hidden');
  }
}
async function refreshAll() {
  await renderBalance();
  await renderOpeningDisplay();
  await renderList();
}

function bindFAB() {
  const fab = document.getElementById('fab');
  const fabMenu = document.getElementById('fabMenu');

  fab.addEventListener('click', () => {
    const open = fabMenu.classList.toggle('show');
    fab.textContent = open ? '×' : '+';
  });

  fabMenu.querySelectorAll('button').forEach(b => {
    b.addEventListener('click', () => {
      fabMenu.classList.remove('show');
      fab.textContent = '+';
      openAdd(b.dataset.action);
    });
  });
}

async function init() {
  // Request persistent storage so browser doesn't evict data
  if (navigator.storage && navigator.storage.persist) {
    try { await navigator.storage.persist(); } catch {}
  }

  // Bind all UI
  bindPin();
  bindFAB();
  bindForm();
  bindTabs();
  bindSettings();
 

  // Decide: show PIN screen or app
   const hasPin = !!localStorage.getItem('charity_pin');
  const unlocked = sessionStorage.getItem('charity_unlocked') === '1';

  if (hasPin && !unlocked) {
    showPinScreen(false);
  } else if (!hasPin) {
    showPinScreen(true);
  } else {
    hidePinScreen();
  }

  refreshPinUI();
  await refreshAll();
   checkBackupNotice()
}

// Register service worker (offline support)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(err =>
      console.warn('SW registration failed:', err)
    );
  });
}

document.addEventListener('DOMContentLoaded', init);