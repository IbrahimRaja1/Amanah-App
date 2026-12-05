let currentFilter = 'all';
let searchQuery = '';
let startDate = '';
let endDate = '';
let paymentTypeFilter = 'all';

async function renderList() {
  let txs = await db.transactions.orderBy('date').reverse().toArray();

  // 1. Tab Filter (All, Donation, Funding)
  if (currentFilter !== 'all') {
    txs = txs.filter(t => t.type === currentFilter);
  }

  // 2. Text Search Filter (Name or Amount)
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim();
    txs = txs.filter(t => {
      const nameMatch = t.name && t.name.toLowerCase().includes(q);
      const amountMatch = t.amount && t.amount.toString().includes(q);
      return nameMatch || amountMatch;
    });
  }

  // 3. Date Filter
  if (startDate) txs = txs.filter(t => t.date >= startDate);
  if (endDate) txs = txs.filter(t => t.date <= endDate);

  // 4. Payment Method Filter
  if (paymentTypeFilter !== 'all') {
    txs = txs.filter(t => t.transactionType === paymentTypeFilter);
  }

  const list = document.getElementById('txList');

  if (!txs.length) {
    list.innerHTML = `<div class="empty">No records found.<br>Try changing your filters.</div>`;
    return;
  }

  list.innerHTML = txs.map(t => {
    const isIn = t.type === 'funding_in';
    const typeLabel = (t.transactionType || '').replace('_', ' ');
    
    // NEW: Create the purpose badge if a purpose exists
    const purposeBadge = t.purpose ? `<div class="tx-purpose">📌 ${escHtml(t.purpose)}</div>` : '';

    return `
      <div class="tx-card" data-id="${t.id}">
        <div class="tx-left">
          <div class="tx-name">${escHtml(t.name)}</div>
          <div class="tx-meta">${fmtDate(t.date)} · ${escHtml(typeLabel)}</div>
          ${purposeBadge} <!-- ADDED HERE -->
        </div>
        <div class="tx-amount ${isIn ? 'in' : 'out'}">
          ${isIn ? '+' : '−'} ${fmtMoney(t.amount)}
        </div>
      </div>`;
  }).join('');

  list.querySelectorAll('.tx-card').forEach(card => {
    card.addEventListener('click', () => openEdit(card.dataset.id));
  });
}

function bindTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.dataset.tab;
      renderList();
    });
  });
}

// Bind the filters
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const startDateFilter = document.getElementById('startDateFilter');
  const endDateFilter = document.getElementById('endDateFilter');
  const typeFilter = document.getElementById('typeFilter');
  const clearFilterBtn = document.getElementById('clearFilterBtn');
  const searchToggleBtn = document.getElementById('searchToggleBtn');
  const filterSection = document.getElementById('filterSection');

  const checkFilters = () => {
    if (startDate || endDate || paymentTypeFilter !== 'all') {
      clearFilterBtn.classList.remove('hidden');
    } else {
      clearFilterBtn.classList.add('hidden');
    }
    renderList();
  };

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderList();
    });
  }

  if (startDateFilter && endDateFilter) {
    startDateFilter.addEventListener('change', (e) => {
      startDate = e.target.value;
      checkFilters();
    });
    endDateFilter.addEventListener('change', (e) => {
      endDate = e.target.value;
      checkFilters();
    });
  }

  if (typeFilter) {
    typeFilter.addEventListener('change', (e) => {
      paymentTypeFilter = e.target.value;
      checkFilters();
    });
  }

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener('click', () => {
      if(startDateFilter) startDateFilter.value = '';
      if(endDateFilter) endDateFilter.value = '';
      if(typeFilter) typeFilter.value = 'all';
      
      startDate = '';
      endDate = '';
      paymentTypeFilter = 'all';
      
      checkFilters();
    });
  }

  if (searchToggleBtn && filterSection) {
    searchToggleBtn.addEventListener('click', () => {
      filterSection.classList.toggle('hidden');
      
      if (filterSection.classList.contains('hidden')) {
        // Clear everything when closing
        if(searchInput) searchInput.value = '';
        if(startDateFilter) startDateFilter.value = '';
        if(endDateFilter) endDateFilter.value = '';
        if(typeFilter) typeFilter.value = 'all';
        
        searchQuery = '';
        startDate = '';
        endDate = '';
        paymentTypeFilter = 'all';
        if(clearFilterBtn) clearFilterBtn.classList.add('hidden');
        renderList();
      } else {
        setTimeout(() => searchInput.focus(), 100);
      }
    });
  }
});