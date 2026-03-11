import midtransClient from 'midtrans-client';

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

// Setting up Snap client
export const snap = new midtransClient.Snap({
  isProduction: isProduction,
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || ''
});

export async function createTransaction(orderId: string, grossAmount: number) {
  try {
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: grossAmount
      },
      credit_card: {
        secure: true
      }
    };
    
    // Create transaction token
    const transaction = await snap.createTransaction(parameter);
    return transaction.token;
  } catch (error) {
    console.error('Failed to create Midtrans transaction:', error);
    throw error;
  }
}
