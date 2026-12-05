// Balance rule:
//   Available = Opening Balance
//             + Σ(Funding)     (money IN)
//             − Σ(Donations)       (money OUT)

async function renderBalance() {
  const all = await db.transactions.toArray();

  const funding = all
    .filter(t => t.type === 'funding_in')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const given = all
    .filter(t => t.type === 'donation_out')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const opening = Number(await getSetting('opening_balance', 0)) || 0;

  const balance = opening + funding - given;

  const balEl = document.getElementById('balanceAmount');
  balEl.textContent = fmtMoney(balance);
  document.getElementById('fundingTotal').textContent = fmtMoney(funding);
  document.getElementById('givenTotal').textContent = fmtMoney(given);
}