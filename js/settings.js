const settingsModal = document.getElementById('settingsModal');

function bindSettings() {
  document.getElementById('settingsBtn').addEventListener('click', () => {
    refreshPinUI();
    settingsModal.classList.add('show');
  });

  document.getElementById('closeSettings').addEventListener('click', () =>
    settingsModal.classList.remove('show')
  );
  settingsModal.addEventListener('click', e => {
    if (e.target === settingsModal) settingsModal.classList.remove('show');
  });

    // ============================================================
  // EXPORT JSON (with opening balance + backup tracking)
  // ============================================================
  document.getElementById('exportBtn').addEventListener('click', async () => {
    // 1. Get all data
    const txs = await db.transactions.toArray(); 
    const opening = Number(await getSetting('opening_balance', 0)) || 0;

    // 2. Build the clean payload (no security keys needed anymore)
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      openingBalance: opening,
      transactions: txs
    };

    // 3. Download the file
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const filename = `amanah-backup-${new Date().toISOString().slice(0,10)}.json`;
    downloadBlob(blob, filename);
    
    // 4. NEW: Save the date so the yellow banner hides
    localStorage.setItem('last_backup_date', new Date().toISOString());
    
    // 5. NEW: Hide the banner immediately
    const notice = document.getElementById('backupNotice');
    if (notice) notice.classList.add('hidden');
  });

    // ============================================================
  // IMPORT JSON
  // ============================================================
  document.getElementById('importInput').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;

    if (!confirm('Import this backup? Existing transactions with the same ID will be overwritten.')) {
      e.target.value = '';
      return;
    }

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.transactions || !Array.isArray(data.transactions)) {
        alert('Invalid backup file: missing transactions list.');
        e.target.value = '';
        return;
      }

      // Restore opening balance
      if (typeof data.openingBalance === 'number') {
        await setSetting('opening_balance', data.openingBalance);
      }

      // Restore transactions
      let count = 0;
      for (const t of data.transactions) {
        await db.transactions.put(t); // Save directly (no decryption needed)
        count++;
      }

      alert(`Imported ${count} transaction(s) successfully.`);
      await refreshAll();
      e.target.value = '';
    } catch (err) {
      alert('Import failed: ' + err.message);
      e.target.value = '';
    }
  });

  // ============================================================
  // EXPORT CSV (with opening balance header row)
  // ============================================================
  document.getElementById('csvBtn').addEventListener('click', async () => {
    const txs = await db.transactions.orderBy('date').toArray();
    const headers = [
      'ID', 'Type', 'Name', 'Amount', 'TransactionType', 'Date',
      'ChequeNo', 'OnlineRef', 'Contact', 'NationalID', 'Address', 'PersonalDetails', 'CreatedAt'
    ];
    const rows = txs.map(t => [
      t.id, t.type, t.name, t.amount, t.transactionType, t.date,
      t.chequeNo || '', t.onlineRef || '', t.contactNumber || '',
      t.nationalId || '', t.address || '', t.personalDetails || '',
      new Date(t.createdAt).toISOString()
    ]);

    const csvEscape = v => {
      const s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };

    const openingVal = Number(await getSetting('opening_balance', 0)) || 0;
    const csvBody = [headers, ...rows].map(r => r.map(csvEscape).join(',')).join('\r\n');

    // Prepend opening balance as a header note
    const csv =
      `Opening Balance,${csvEscape(openingVal)}\r\n\r\n` + csvBody;

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    downloadBlob(blob, `charity-transactions-${new Date().toISOString().slice(0,10)}.csv`);
  });

  // ============================================================
  // CLEAR ALL DATA
  // ============================================================
  document.getElementById('clearAllBtn').addEventListener('click', async () => {
    if (!confirm('DELETE ALL data permanently? This cannot be undone. Make sure you have a backup.')) return;
    if (!confirm('Are you absolutely sure?')) return;
    await db.transactions.clear();
    await db.settings.clear();
    alert('All data deleted.');
    await refreshAll();
  });

  // ============================================================
  // OPENING BALANCE MODAL
  // ============================================================
  const openingModal = document.getElementById('openingModal');

  document.getElementById('editOpeningBtn').addEventListener('click', async () => {
    const current = Number(await getSetting('opening_balance', 0)) || 0;
    document.getElementById('openingInput').value = current || '';
    openingModal.classList.add('show');
  });

  document.getElementById('closeOpening').addEventListener('click', () =>
    openingModal.classList.remove('show')
  );
  openingModal.addEventListener('click', e => {
    if (e.target === openingModal) openingModal.classList.remove('show');
  });

  document.getElementById('saveOpeningBtn').addEventListener('click', async () => {
    const raw = document.getElementById('openingInput').value;
    const val = Number(raw) || 0;
     if (val < 0) {
      alert("Opening balance cannot be negative.");
      return;
    }
    await setSetting('opening_balance', val);
    openingModal.classList.remove('show');
    await renderBalance();
    await renderOpeningDisplay();
  });
}
  // Open Settings when clicking "Backup Now" on the banner
  const goToBackupBtn = document.getElementById('goToBackupBtn');
  if (goToBackupBtn) {
    goToBackupBtn.addEventListener('click', () => {
      settingsModal.classList.add('show');
    });
  }

// ============================================================
// HELPERS
// ============================================================
async function renderOpeningDisplay() {
  const opening = Number(await getSetting('opening_balance', 0)) || 0;
  document.getElementById('openingDisplay').textContent = fmtMoney(opening);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}