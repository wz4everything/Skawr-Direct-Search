import Fuse from 'fuse.js';
import type { HarajListing } from './scraper';

export interface RankedListing extends HarajListing {
    relevanceScore: number;
    scoreBreakdown: {
        textRelevance: number;
        recency: number;
        priceCompleteness: number;
        quality: number;
    };
}

/**
 * Powerful ranking algorithm that scores listings based on multiple factors
 * @param listings - Array of scraped listings
 * @param query - The search query
 * @returns Sorted array of ranked listings with scores
 */
export function rankListings(
    listings: HarajListing[],
    query: string
): RankedListing[] {
    const rankedListings: RankedListing[] = listings.map((listing) => {
        // 1. TEXT RELEVANCE SCORE (40%)
        const textRelevanceScore = calculateTextRelevance(listing, query);

        // 2. RECENCY SCORE (25%)
        const recencyScore = calculateRecencyScore(listing.timePosted);

        // 3. PRICE COMPLETENESS SCORE (15%)
        const priceCompletenessScore = listing.price ? 1.0 : 0.0;

        // 4. QUALITY SCORE (20%)
        const qualityScore = calculateQualityScore(listing);

        // Calculate weighted final score
        const relevanceScore =
            textRelevanceScore * 0.4 +
            recencyScore * 0.25 +
            priceCompletenessScore * 0.15 +
            qualityScore * 0.2;

        return {
            ...listing,
            relevanceScore,
            scoreBreakdown: {
                textRelevance: textRelevanceScore,
                recency: recencyScore,
                priceCompleteness: priceCompletenessScore,
                quality: qualityScore,
            },
        };
    });

    // Sort by relevance score (highest first)
    rankedListings.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return rankedListings;
}

/**
 * Calculate text relevance using fuzzy matching
 * Higher score means better match to the search query
 */
function calculateTextRelevance(listing: HarajListing, query: string): number {
    // Normalize query and title for comparison
    const normalizedQuery = query.toLowerCase().trim();
    const normalizedTitle = listing.title.toLowerCase().trim();

    // Exact match gets highest score
    if (normalizedTitle === normalizedQuery) {
        return 1.0;
    }

    // Check if title contains the exact query
    if (normalizedTitle.includes(normalizedQuery)) {
        // Position matters - earlier in title is better
        const position = normalizedTitle.indexOf(normalizedQuery);
        const positionPenalty = position / normalizedTitle.length;
        return 0.9 - positionPenalty * 0.2;
    }

    // Use Fuse.js for fuzzy matching
    const fuse = new Fuse([listing], {
        keys: ['title'],
        threshold: 0.4,
        includeScore: true,
    });

    const results = fuse.search(query);

    if (results.length > 0 && results[0].score !== undefined) {
        // Fuse.js score is 0 (perfect) to 1 (terrible), so invert it
        return 1 - results[0].score;
    }

    // Fallback: check for individual word matches
    const queryWords = normalizedQuery.split(/\s+/);
    const titleWords = normalizedTitle.split(/\s+/);

    let matchedWords = 0;
    for (const qWord of queryWords) {
        if (titleWords.some(tWord => tWord.includes(qWord) || qWord.includes(tWord))) {
            matchedWords++;
        }
    }

    return matchedWords / Math.max(queryWords.length, 1) * 0.5;
}

/**
 * Calculate recency score based on time posted
 * Newer listings get higher scores
 */
function calculateRecencyScore(timePosted?: string): number {
    if (!timePosted) {
        return 0.3; // Default middle score for unknown time
    }

    const normalized = timePosted.toLowerCase();

    // Parse Arabic time expressions
    // "قبل" means "ago"
    // Common patterns: "قبل دقيقة" (1 min ago), "قبل ساعة" (1 hour ago), "قبل يوم" (1 day ago)

    if (normalized.includes('دقيقة') || normalized.includes('دقائق')) {
        // Minutes ago - very fresh
        return 1.0;
    }

    if (normalized.includes('ساعة') || normalized.includes('ساعات')) {
        // Hours ago - fresh
        const hourMatch = timePosted.match(/(\d+)/);
        const hours = hourMatch ? parseInt(hourMatch[1]) : 1;

        if (hours <= 2) return 0.95;
        if (hours <= 6) return 0.85;
        if (hours <= 12) return 0.75;
        return 0.65;
    }

    if (normalized.includes('يوم') || normalized.includes('أيام')) {
        // Days ago - moderately fresh
        const dayMatch = timePosted.match(/(\d+)/);
        const days = dayMatch ? parseInt(dayMatch[1]) : 1;

        if (days === 1) return 0.6;
        if (days <= 3) return 0.5;
        if (days <= 7) return 0.4;
        return 0.25;
    }

    if (normalized.includes('أسبوع') || normalized.includes('أسابيع') || normalized.includes('اسبوع')) {
        // Weeks ago - older
        return 0.2;
    }

    if (normalized.includes('شهر') || normalized.includes('أشهر')) {
        // Months ago - old
        return 0.1;
    }

    // Unknown format
    return 0.3;
}

/**
 * Calculate quality score based on listing completeness
 * Better listings with more information get higher scores
 */
function calculateQualityScore(listing: HarajListing): number {
    let score = 0;
    const weights = {
        title: 0.2,
        image: 0.3,
        location: 0.15,
        seller: 0.15,
        titleLength: 0.2,
    };

    // Title quality (based on length - longer, more descriptive titles are better)
    if (listing.title.length >= 20 && listing.title.length <= 100) {
        score += weights.titleLength;
    } else if (listing.title.length > 100) {
        score += weights.titleLength * 0.7; // Penalize overly long titles
    } else {
        score += weights.titleLength * (listing.title.length / 20); // Partial credit for short titles
    }

    // Has actual title (always true if we got here, but good practice)
    if (listing.title) {
        score += weights.title;
    }

    // Has image
    if (listing.imageUrl) {
        score += weights.image;
    }

    // Has location
    if (listing.location) {
        score += weights.location;
    }

    // Has seller info
    if (listing.seller) {
        score += weights.seller;
    }

    return score;
}
