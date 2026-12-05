# Array to Table & Card Visualizer

A free, fast, and interactive web application built with **Next.js**, **TypeScript**, and **Tailwind CSS** to parse, inspect, edit, and visualize dynamic JavaScript/JSON arrays, `.json` files, and REST API responses in **Table View** and **Card View**.

## Key Features

- **Dynamic Array Parser:** Paste any JS/JSON array (`const ... = [...]` or `[...]`) with `//` or `/* */` comments and automatic column/field detection.
- **Line-Numbered Error Inspector:** Highlights exact syntax or parsing error lines with nearby code context.
- **API Endpoint Fetcher:** Fetch JSON data directly from REST API URLs and automatically extract array records from root or common wrapper keys (`data`, `items`, `results`, `records`, `rows`).
- **Strict `.json` File Import:** Import local `.json` files safely while blocking non-JSON file formats.
- **Table View & Card View:** Switch seamlessly between a structured data grid and responsive cards with adaptive 3-column layout for normal records and 1-column layout for heavy/nested JSON records.
- **Inline Record Editing & Code Sync:** Edit any record directly in Table or Card view and automatically sync the updated array code in the editor.
- **Instant Search & Copy Code:** Filter records across keys and values in real time, and copy the source or updated code with one click.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS

## Local Setup

```bash
npm install
npm run dev
```
