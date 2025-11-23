import { NextResponse } from 'next/server';
import { scrapeHarajSearch } from '@/lib/scraper';
import { rankListings } from '@/lib/ranker';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q');

        if (!query) {
            return NextResponse.json(
                { error: 'Query parameter "q" is required' },
                { status: 400 }
            );
        }

        console.log(`Processing search request for: ${query}`);

        // Step 1: Scrape listings from Haraj.com.sa
        const listings = await scrapeHarajSearch(query, 100);

        if (listings.length === 0) {
            return NextResponse.json({
                query,
                results: [],
                totalResults: 0,
                message: 'No results found',
            });
        }

        // Step 2: Rank listings using the powerful algorithm
        const rankedListings = rankListings(listings, query);

        console.log(`Returning ${rankedListings.length} ranked results`);

        // Return ranked results
        return NextResponse.json({
            query,
            results: rankedListings,
            totalResults: rankedListings.length,
        });

    } catch (error) {
        console.error('Search API error:', error);
        return NextResponse.json(
            {
                error: 'Failed to fetch search results',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
