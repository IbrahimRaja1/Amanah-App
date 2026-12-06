const fs = require('fs');
const crypto = require('crypto');

const csvFile = 'Family Fund.csv';
const jsonFile = 'amanah-backup.json';

// Month mapping
const months = { 'JAN': '01', 'FEB': '02', 'MAR': '03', 'APR': '04', 'MAY': '05', 'JUN': '06', 'JUL': '07', 'AUG': '08', 'SEP': '09', 'OCT': '10', 'NOV': '11', 'DEC': '12' };
const year = '2026'; // Change this if you want 2026

if (!fs.existsSync(csvFile)) {
  console.error(`Error: ${csvFile} not found. Did you save the Excel file as CSV?`);
  process.exit(1);
}

const fileContent = fs.readFileSync(csvFile, 'utf8');
const lines = fileContent.split('\n').map(line => line.trim()).filter(line => line);
const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

const transactions = [];

for (let i = 1; i < lines.length; i++) {
  const row = lines[i].split(',').map(cell => cell.replace(/"/g, '').trim());
  const name = row[0];

  if (!name || ['MONTHLY TOTAL', 'EXPENDITURE', 'REM. AMOUNT', 'GRAND TOTAL'].includes(name)) break;

  for (let j = 1; j < headers.length; j++) {
    const month = headers[j].toUpperCase();
    if (!months[month]) continue; 

    const amountStr = row[j];
    if (!amountStr || isNaN(parseFloat(amountStr))) continue;

    transactions.push({
      id: crypto.randomUUID(),
      type: 'funding_in',
      name: name,
      amount: parseFloat(amountStr),
      transactionType: 'online',
      date: `${year}-${months[month]}-01`,
      purpose: 'Family Fund',
      chequeNo: null,
      onlineRef: null,
      contactNumber: null,
      nationalId: null,
      address: null,
      personalDetails: null,
      createdAt: Date.now()
    });
  }
}

const payload = {
  version: 2,
  exportedAt: new Date().toISOString(),
  openingBalance: 0,
  transactions: transactions
};

fs.writeFileSync(jsonFile, JSON.stringify(payload, null, 2));
console.log(`Successfully created ${jsonFile} with ${transactions.length} transactions!`);