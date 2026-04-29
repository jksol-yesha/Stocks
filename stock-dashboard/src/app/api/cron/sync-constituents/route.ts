import { NextResponse } from 'next/server';
import { DataSyncer } from '@/services/DataSyncer';

// Note: To secure this in production on Vercel, check the Authorization header against CRON_SECRET
export async function GET(request: Request) {
  try {
    const res = await DataSyncer.syncIndexConstituents('NIFTY50');
    return NextResponse.json({ message: 'Sync complete', ...res });
  } catch (error: any) {
    console.error('Constituent sync error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
