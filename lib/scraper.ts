import * as cheerio from 'cheerio';

export interface HarajListing {
    id: string;
    title: string;
    url: string;
    price?: string;
    location?: string;
    timePosted?: string;
    seller?: string;
    imageUrl?: string;
}

/**
 * Fetches and parses search results from Haraj.com.sa
 * @param query - The search query
 * @param maxResults - Maximum number of results to fetch (default: 100)
 * @returns Array of HarajListing objects
 */
export async function scrapeHarajSearch(
    query: string,
    maxResults: number = 100
): Promise<HarajListing[]> {
    const listings: HarajListing[] = [];
    const baseUrl = 'https://haraj.com.sa';
    const searchUrl = `${baseUrl}/search/${encodeURIComponent(query)}`;

    try {
        // Fetch the search results page
        const response = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'ar,en;q=0.9',
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        // Parse the search results
        // Based on the structure we observed, each listing is in a structured div
        // We'll look for links that contain listing IDs in their href
        $('a[href*="/11"]').each((index, element) => {
            if (listings.length >= maxResults) return false; // Stop if we have enough

            const $elem = $(element);
            const href = $elem.attr('href');

            if (!href || !href.match(/\/\d{11,}\//)) {
                return; // Skip if not a listing link
            }

            // Extract listing ID from URL
            const idMatch = href.match(/\/(\d{11,})\//);
            if (!idMatch) return;

            const id = idMatch[1];

            // Skip duplicates
            if (listings.some(l => l.id === id)) return;

            // Extract title from h3 > span or directly from the link
            const title = $elem.find('h3 span').text().trim() || $elem.find('h3').text().trim();

            if (!title) return; // Skip if no title

            const url = href.startsWith('http') ? href : `${baseUrl}${href}`;

            // Try to find associated information
            // Look for parent containers that might have price, location, etc.
            const $container = $elem.closest('div').parent();

            // Look for price (usually in a span with numbers)
            let price: string | undefined;
            $container.find('span').each((_, priceElem) => {
                const text = $(priceElem).text().trim();
                // Check if it looks like a price (numbers with possible currency)
                if (/^\d+(\s*ريال)?$/.test(text) && !price) {
                    price = text;
                }
            });

            // Look for location (links to /city/)
            const location = $container.find('a[href*="/city/"]').first().text().trim();

            // Look for time posted (usually contains "قبل" meaning "ago")
            let timePosted: string | undefined;
            $container.find('*').each((_, timeElem) => {
                const text = $(timeElem).text().trim();
                if (text.includes('قبل') && !timePosted) {
                    timePosted = text;
                }
            });

            // Look for seller (links to /users/)
            const seller = $container.find('a[href*="/users/"]').first().text().trim();

            // Look for image
            const imageUrl = $container.find('img').first().attr('src');

            listings.push({
                id,
                title,
                url,
                price,
                location: location || undefined,
                timePosted: timePosted || undefined,
                seller: seller || undefined,
                imageUrl: imageUrl || undefined,
            });
        });

        console.log(`Scraped ${listings.length} listings for query: ${query}`);
        return listings;

    } catch (error) {
        console.error('Error scraping Haraj:', error);
        throw new Error(`Failed to scrape Haraj.com.sa: ${error}`);
    }
}
