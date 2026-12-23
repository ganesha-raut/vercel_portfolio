import { NextResponse } from 'next/server';
import { getPortfolioData } from '@/lib/portfolio-fetcher';

// Cache the aggregated public portfolio response. The underlying data loaders
// already use tagged caches, and the admin revalidation route clears this path
// after an authorised content update.
export const revalidate = 3600;

export async function GET() {
  try {
    const data = await getPortfolioData();
    const response = NextResponse.json(data);

    return response;
  } catch (error) {
    console.error('Failed to fetch portfolio data:', error);
    return NextResponse.json({ error: 'Failed to fetch portfolio data' }, { status: 500 });
  }
}
