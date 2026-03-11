import { spawn } from 'child_process';
import * as os from 'os';

interface PrintJob {
  filePath: string;
  orderId: string;
}

class PrintQueue {
  private queue: PrintJob[] = [];
  private isPrinting = false;

  public addJob(job: PrintJob) {
    this.queue.push(job);
    console.log(`[Queue] Added job for order ${job.orderId}. Queue length: ${this.queue.length}`);
    this.processQueue();
  }

  private async processQueue() {
    if (this.isPrinting || this.queue.length === 0) {
      return;
    }

    this.isPrinting = true;
    const currentJob = this.queue.shift();

    if (currentJob) {
      await this.printDocument(currentJob);
    }

    this.isPrinting = false;
    this.processQueue(); // Process next job
  }

  private printDocument(job: PrintJob): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log(`[Print] Starting print job for order ${job.orderId} (File: ${job.filePath})`);

      const platform = os.platform();
      let command = '';
      let args: string[] = [];

      if (platform === 'win32') {
        // Use the absolute path provided for PDFtoPrinter.exe
        command = 'C:\\Users\\Hins_X\\Documents\\webservice_printing\\PDFtoPrinter.exe';
        args = [job.filePath];
      } else {
        // Linux/macOS
        command = 'lp';
        args = [job.filePath];
      }

      const printProcess = spawn(command, args);

      printProcess.on('close', (code) => {
        if (code === 0) {
          console.log(`[Print] Successfully printed order ${job.orderId}`);
          resolve();
        } else {
          console.error(`[Print] Failed to print order ${job.orderId}. Exit code: ${code}`);
          // Resolve anyway to prevent queue from blocking indefinitely,
          // but you might want to handle this differently in a real scenario
          resolve();
        }
      });

      printProcess.on('error', (err) => {
         console.error(`[Print] Error executing print command for order ${job.orderId}:`, err);
         resolve();
      });
    });
  }
}

export const printQueue = new PrintQueue();
