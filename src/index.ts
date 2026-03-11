import { Elysia, t } from 'elysia';
import { staticPlugin } from '@elysiajs/static';
import { getPdfPageCount } from './utils/pdfUtils';
import { createTransaction } from './services/midtransService';
import { printQueue } from './services/printQueueService';
import * as fs from 'fs';
import * as path from 'path';

// --- Server Configuration ---
const port = process.env.PORT || 3000;
const PRICE_PER_PAGE = parseInt(process.env.PRICE_PER_PAGE || '400', 10);
const uploadsDir = path.join(process.cwd(), 'uploads');

// Ensure 'uploads' directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Temporary in-memory store mapping OrderId to its physical file path
// In a real app, use a database (SQLite, Postgres, etc.)
const orderFileMap = new Map<string, string>();

const app = new Elysia()
  // 1. Serve static files from 'public' directory
  .use(staticPlugin({
    assets: 'public',
    prefix: '/'
  }))
  
  // 2. Health check / Root fallback
  .get('/', ({ set }) => {
     set.redirect = '/index.html';
  })

  // 3. Request Print Order (Upload PDF -> Calculate Price -> Get Midtrans Snap Token)
  .post('/order', async ({ body, set }) => {
     try {
       const file = body.file as File;
       if (!file || file.type !== 'application/pdf') {
         set.status = 400;
         return { error: 'Hanya menerima file PDF' };
       }

       // Generate Order ID
       const orderId = `ORDER-${Date.now()}`;
       const fileName = `${orderId}.pdf`;
       const filePath = path.join(uploadsDir, fileName);

       // Read file and parse PDF
       const arrayBuffer = await file.arrayBuffer();
       const buffer = Buffer.from(arrayBuffer);
       
       // Calculate pages & price
       const pageCount = await getPdfPageCount(buffer);
       const grossAmount = pageCount * PRICE_PER_PAGE;
       
       // Save file to disk
       fs.writeFileSync(filePath, buffer);
       
       // Store mapping for webhook lookup
       orderFileMap.set(orderId, filePath);

       // Request Midtrans Token
       const token = await createTransaction(orderId, grossAmount);

       return {
         orderId,
         token,
         pageCount,
         grossAmount
       };
     } catch (err: any) {
        console.error('Error creating order:', err);
        set.status = 500;
        return { error: err.message || 'Server error' };
     }
  }, {
     body: t.Object({
       file: t.File()
     })
  })

  // 4. Midtrans Webhook Callback
  .post('/webhook', async ({ body, set }) => {
     try {
       // Typically you'd verify the signature key here for security
       const payload = body as any;
       const orderId = payload.order_id;
       const transactionStatus = payload.transaction_status;

       console.log(`[Webhook] Received update for order ${orderId}: ${transactionStatus}`);

       if (transactionStatus === 'settlement' || transactionStatus === 'capture') {
          const filePath = orderFileMap.get(orderId);
          if (filePath) {
             printQueue.addJob({
               orderId,
               filePath
             });
          } else {
             console.error(`[Webhook] File path not found for order ${orderId}`);
          }
       }

       return { status: 'OK' };
     } catch (err) {
       console.error('Webhook Error:', err);
       set.status = 500;
       return { error: 'Failed processing webhook' };
     }
  })
  
  .listen(port);

console.log(`🖨️ ElysiaJS Print Service is running at http://localhost:${port}`);
