import { NextResponse } from 'next/server';
import { DataSyncer } from '@/services/DataSyncer';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const res = await DataSyncer.syncLivePrices('NIFTY50');
    return NextResponse.json({ message: 'Price sync complete', ...res });
  } catch (error: any) {
    console.error('Price sync error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
