const formModal = document.getElementById('formModal');
const txForm = document.getElementById('txForm');

function setProofVisibility() {
  const val = document.querySelector('input[name="txTypeRadio"]:checked')?.value;
  
  const chequeField = document.getElementById('chequeNoField');
  const onlineField = document.getElementById('onlineRefField');
  
  if (chequeField) {
    chequeField.classList.toggle('hidden', val !== 'cheque');
  }
  
  if (onlineField) {
    onlineField.classList.toggle('hidden', val !== 'online_transfer');
  }
}

function resetForm() {
  txForm.reset();
  document.getElementById('txId').value = '';
  document.getElementById('txType').value = '';
  document.getElementById('formError').classList.add('hidden');
  document.getElementById('deleteBtn').classList.add('hidden');
  document.getElementById('optionalFields').classList.add('hidden');
  document.getElementById('optionalToggle').textContent = '▼ Optional Details';
  document.getElementById('date').value = new Date().toISOString().slice(0, 10);
  setProofVisibility();
}

function openAdd(type) {
  resetForm();
  document.getElementById('txType').value = type;
  document.getElementById('formTitle').textContent =
    type === 'donation_out' ? 'Donation' : 'Funding';
  formModal.classList.add('show');
}

async function openEdit(id) {
  resetForm();
  const tx = await db.transactions.get(id);
  if (!tx) return;

  document.getElementById('txId').value = tx.id;
  document.getElementById('txType').value = tx.type;
  document.getElementById('formTitle').textContent =
    tx.type === 'donation_out' ? 'Donation' : 'Funding';

  document.getElementById('name').value = tx.name || '';
  document.getElementById('amount').value = tx.amount || '';
  document.getElementById('date').value = tx.date || '';

  const radio = document.querySelector(`input[name="txTypeRadio"][value="${tx.transactionType}"]`);
  if (radio) radio.checked = true;
  setProofVisibility();

  document.getElementById('purpose').value = tx.purpose || '';
  document.getElementById('chequeNo').value = tx.chequeNo || '';
  document.getElementById('onlineRef').value = tx.onlineRef || '';
  document.getElementById('contactNumber').value = tx.contactNumber || '';
  document.getElementById('nationalId').value = tx.nationalId || '';
  document.getElementById('address').value = tx.address || '';
  document.getElementById('personalDetails').value = tx.personalDetails || '';

  if (tx.purpose || tx.contactNumber || tx.nationalId || tx.address || tx.personalDetails) {
    document.getElementById('optionalFields').classList.remove('hidden');
    document.getElementById('optionalToggle').textContent = '▲ Hide Optional Details';
  }

  document.getElementById('deleteBtn').classList.remove('hidden');
  formModal.classList.add('show');
}

function bindForm() {
  document.querySelectorAll('input[name="txTypeRadio"]').forEach(r =>
    r.addEventListener('change', setProofVisibility)
  );

  document.getElementById('optionalToggle').addEventListener('click', e => {
    const fields = document.getElementById('optionalFields');
    const isHidden = fields.classList.toggle('hidden');
    e.target.textContent = isHidden ? '▼ Optional Details' : '▲ Hide Optional Details';
  });

  document.getElementById('closeForm').addEventListener('click', () =>
    formModal.classList.remove('show')
  );
  formModal.addEventListener('click', e => {
    if (e.target === formModal) formModal.classList.remove('show');
  });

  // Restrict cheque input to numbers only
  const chequeInput = document.getElementById('chequeNo');
  if (chequeInput) {
    chequeInput.addEventListener('input', function (e) {
      this.value = this.value.replace(/[^0-9]/g, '').slice(0, 3);
    });
  }

  // Save
  txForm.addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('formError');
    errEl.classList.add('hidden');

    const name = document.getElementById('name').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const transactionType = document.querySelector('input[name="txTypeRadio"]:checked')?.value;
    const date = document.getElementById('date').value;

    const errors = [];
    if (!name) errors.push('Name is required');
    if (!amount || amount <= 0) errors.push('Valid amount is required');
    if (!transactionType) errors.push('Transaction type is required');
    if (!date) errors.push('Date is required');

    // UPDATED: Cheque Number is now optional, but if filled, must be 3 digits
    if (transactionType === 'cheque') {
      const chequeVal = document.getElementById('chequeNo').value.trim();
      if (chequeVal !== '' && !/^\d{3}$/.test(chequeVal)) {
        errors.push('Cheque number must be exactly 3 digits (or leave it blank)');
      }
    }

    if (errors.length) {
      errEl.textContent = errors.join(' · ');
      errEl.classList.remove('hidden');
      return;
    }

    const existingId = document.getElementById('txId').value;
    const existing = existingId ? await db.transactions.get(existingId) : null;

    // Prevent Available Balance from going negative
    const type = document.getElementById('txType').value;

    if (type.includes('donation') || type.includes('charity')) {
      const all = await db.transactions.toArray();

      const funding = all.filter(t => t.type.includes('funding')).reduce((s, t) => s + Number(t.amount || 0), 0);
      const given = all.filter(t => t.type.includes('donation') || t.type.includes('charity')).reduce((s, t) => s + Number(t.amount || 0), 0);
      const opening = Number(await getSetting('opening_balance', 0)) || 0;

      let currentBalance = opening + funding - given;

      // If editing an existing donation, we must refund the old amount to the balance first before checking
      if (existing && (existing.type.includes('donation') || existing.type.includes('charity'))) {
        currentBalance += Number(existing.amount);
      }

      if (amount > currentBalance) {
        errEl.textContent = `Insufficient funds. Available balance is ${fmtMoney(currentBalance)}.`;
        errEl.classList.remove('hidden');
        return;
      }
    }

    const tx = {
      id: existingId || crypto.randomUUID(),
      type: document.getElementById('txType').value,
      name,
      amount,
      transactionType,
      date,
      purpose: document.getElementById('purpose').value || null,
      chequeNo: document.getElementById('chequeNo').value || null,
      onlineRef: document.getElementById('onlineRef').value || null,
      contactNumber: document.getElementById('contactNumber').value || null,
      nationalId: document.getElementById('nationalId').value || null,
      address: document.getElementById('address').value || null,
      personalDetails: document.getElementById('personalDetails').value || null,
      createdAt: existing ? existing.createdAt : Date.now()
    };

    await db.transactions.put(tx);
    formModal.classList.remove('show');
    await refreshAll();
  });

  // Delete
  document.getElementById('deleteBtn').addEventListener('click', async () => {
    const id = document.getElementById('txId').value;
    if (!id) return;
    if (!confirm('Delete this transaction? This cannot be undone.')) return;
    await db.transactions.delete(id);
    formModal.classList.remove('show');
    await refreshAll();
  });
}