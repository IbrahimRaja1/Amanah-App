# Amanah Ledger

**Amanah Ledger** is a modern, offline-first Progressive Web App (PWA) designed to track charitable funds, donations, and foreign funding with absolute privacy. 

Built for mobile and desktop, it stores all data locally on your device—no servers, no tracking, no cloud required.

## ✨ Features

- **100% Offline-First:** Works perfectly without an internet connection.
- **Installable PWA:** Add to your Android or iOS home screen like a native app.
- **Dual Ledger System:** Track **Funding In** (money received) and **Donations Out** (money given) separately.
- **Smart Balance:** Automatically calculates available funds (`Opening Balance + Funding - Donations`).
- **Overdraft Protection:** Prevents you from donating more money than you physically have.
- **Advanced Filtering:** Search by name, amount, date range, and payment method.
- **PIN Lock:** Protect your sensitive data from prying eyes.
- **Data Portability:** Export your entire database to a JSON backup or CSV for Excel.

## 🛠️ Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Database:** IndexedDB (via [Dexie.js](https://dexie.org/))
- **Offline Support:** Service Worker (Caching)
- **Icons:** Custom SVG & Favicon.io
- **Fonts:** Plus Jakarta Sans (Google Fonts)

## 🚀 How to Run Locally

Because this app uses Service Workers and IndexedDB, you **cannot** just double-click `index.html`. You must run it on a local server.

