# ElysiaJS Auto-Print Service Walkthrough

I have successfully created the minimal full-stack project for the automated PDF print service using ElysiaJS and Bun. 

Here is what was accomplished:

## Project Structure
The project is built within `c:\Users\Hins_X\Documents\webservice_printing` with a clear separation of logic:
- `package.json` & `tsconfig.json`: Defines Bun and TypeScript configurations.
- `public/index.html`: The static frontend built with Tailwind CSS via CDN.
- `src/index.ts`: The main Elysia server.
- `src/utils/pdfUtils.ts`: Uses `pdf-lib` to count PDF pages.
- `src/services/midtransService.ts`: Configures the `midtrans-client` for Snap.
- `src/services/printQueueService.ts`: Manages the local print queue and initiates printing using `child_process.spawn`.

## Key Features Implemented

1. **Frontend (Static Page)**:
   - A clean, modern UI for uploading PDF files.
   - Dynamic price calculation based on page count (`Rp 400` per page).
   - Integration with Midtrans Snap.js to handle the payment popup.

2. **Backend API**:
   - `POST /order`: Receives the PDF upload, saves it temporarily in the `uploads/` folder, calculates the total price, and requests a Snap token from Midtrans.
   - `POST /webhook`: Listens for Midtrans notifications. When a `settlement` or `capture` status is received, it pushes the corresponding file into the print queue.

3. **Auto-Print Logic & Queue**:
   - An array-based queue processes one PDF at a time.
   - Uses `child_process.spawn`. It auto-detects `win32` (using `PDFtoPrinter.exe`) or Linux/macOS (using `lp`).

## Panduan Instalasi & Cara Penggunaan

Berikut adalah langkah-langkah dari awal instalasi hingga menjalankan project ini:

### 1. Install Bun
Project ini menggunakan **Bun** sebagai runtime super cepat yang menggantikan Node.js.
*   **Windows**: Buka PowerShell dan jalankan perintah:
    ```powershell
    powershell -c "irm bun.sh/install | iex"
    ```
*   **Mac/Linux**: Buka terminal dan jalankan:
    ```bash
    curl -fsSL https://bun.sh/install | bash
    ```
*(Pastikan Anda merestart terminal setelah instalasi agar perintah `bun` bisa dikenali).*

### 2. Setup Environment Variables (Kunci API)
1. Salin file `.env.example` menjadi `.env`.
2. Buka file `.env` dan masukkan Server Key Midtrans Anda (dapatkan dari Dashboard Midtrans -> Settings -> Access Keys).
3. Buka file `public/index.html` dan cari baris `data-client-key="..."`. Ganti dengan **Client Key** Midtrans Anda.

### 3. Install Library (Dependencies)
Setelah Bun terinstall dan API Keys sudah disetup, install library yang dibutuhkan project ini:
```bash
bun install
bun add elysia @elysiajs/static midtrans-client pdf-lib
```

### 4. Jalankan Server
Untuk menjalankan service dalam mode development (akan otomatis restart jika ada perubahan file):
```bash
bun run dev
```

### 5. Akses Aplikasi
Buka browser Anda dan kunjungi:
👉 **[http://localhost:3000](http://localhost:3000)**

---
**Catatan untuk Auto-Print (Windows)**: File `PDFtoPrinter.exe` sudah dikonfigurasi menggunakan absolute path (`C:\Users\Hins_X\Documents\webservice_printing\PDFtoPrinter.exe`). Pastikan file `.exe` tersebut tidak dipindah dari folder project.
