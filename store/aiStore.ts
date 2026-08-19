import { create } from 'zustand';

export interface PaymentReceipt {
  tx_id: string;
  amount: string;
  asset_id?: number;
  receiver?: string;
  verified_by?: string;
  timestamp?: string;
}

export interface AIResults {
  shortage?: any;
  demand?: any;
  expiry?: any;
  redistribution?: any;
}

export interface AIStoreState {
  isPaid: boolean;
  aiData: AIResults | null;
  txId: string | null;
  paymentReceipt: PaymentReceipt | null;
  setPayment: (txId: string, data: AIResults, receipt?: PaymentReceipt) => void;
  reset: () => void;
}

export const useAIStore = create<AIStoreState>((set) => ({
  isPaid: false,
  aiData: null,
  txId: null,
  paymentReceipt: null,

  setPayment: (txId, data, receipt) =>
    set({
      isPaid: true,
      aiData: data,
      txId,
      paymentReceipt: receipt || null,
    }),

  reset: () =>
    set({
      isPaid: false,
      aiData: null,
      txId: null,
      paymentReceipt: null,
    }),
}));
