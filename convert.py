import csv
import json
import uuid
from datetime import datetime

# --- Configuration ---
CSV_FILE = 'Family Fund.csv'
JSON_FILE = 'amanah-backup.json'
TRANSACTION_TYPE = 'donation_out' # Because this is money given to family members
PAYMENT_METHOD = 'cash' 
YEAR = 2025 # Change to 2026 if you are processing the second sheet

# Month mapping for date creation
MONTHS = {
    'JAN': '01', 'FEB': '02', 'MAR': '03', 'APR': '04',
    'MAY': '05', 'JUN': '06', 'JUL': '07', 'AUG': '08',
    'SEP': '09', 'OCT': '10', 'NOV': '11', 'DEC': '12'
}

transactions = []

try:
    with open(CSV_FILE, mode='r', encoding='utf-8') as file:
        # Skip empty first line if there is one
        first_line = file.readline()
        if first_line.strip() == "":
            pass
        else:
            file.seek(0)

        reader = csv.reader(file)
        headers = next(reader) # ['NAME', 'JAN', 'FEB', ...]
        
        for row in reader:
            if not row or not row[0]:
                continue
                
            name = row[0].strip()
            
            # Stop if we reach the totals at the bottom
            if name in ['MONTHLY TOTAL', 'EXPENDITURE', 'REM. AMOUNT', 'GRAND TOTAL']:
                break
            
            # Loop through the month columns (JAN is index 1, DEC is index 12)
            for i in range(1, 13):
                if i >= len(row):
                    continue
                    
                amount_str = row[i].strip()
                
                # Skip empty cells
                if not amount_str:
                    continue
                    
                try:
                    amount = float(amount_str)
                except ValueError:
                    continue # Skip formulas or errors

                month_name = headers[i].strip().upper()
                month_num = MONTHS.get(month_name, '01')
                date_str = f"{YEAR}-{month_num}-01"

                # Create the transaction object
                transaction = {
                    "id": str(uuid.uuid4()),
                    "type": TRANSACTION_TYPE,
                    "name": name,
                    "amount": amount,
                    "transactionType": PAYMENT_METHOD,
                    "date": date_str,
                    "purpose": "Family Fund",
                    "chequeNo": None,
                    "onlineRef": None,
                    "contactNumber": None,
                    "nationalId": None,
                    "address": None,
                    "personalDetails": None,
                    "createdAt": int(datetime.now().timestamp() * 1000)
                }
                transactions.append(transaction)

    # Build the final JSON structure
    backup_data = {
        "version": 2,
        "exportedAt": datetime.now().isoformat() + "Z",
        "openingBalance": 0,
        "transactions": transactions
    }

    # Save to JSON file
    with open(JSON_FILE, 'w', encoding='utf-8') as json_file:
        json.dump(backup_data, json_file, indent=2)
        
    print(f"Successfully converted {len(transactions)} transactions to {JSON_FILE}")

except FileNotFoundError:
    print(f"Error: Could not find '{CSV_FILE}'. Please make sure the file name is correct and it is in the same folder.")