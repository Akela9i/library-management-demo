# Номын сан — Удирдлагын систем

This is a standalone local demo of the library-management app. It uses sample books,
members, and loans, and stores demo changes in the browser's local storage. It does not
connect to a Base44 account or a production database.

## Run locally

Requirements: Node.js 22.12 or newer.

```bash
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Choose **Демо горимоор нэвтрэх**
on the login page if prompted. Demo records persist in local storage; clear the
`library-management-demo-v1` key in browser storage to restore the sample data.

## Checks

```bash
npm test
npm run build
```
