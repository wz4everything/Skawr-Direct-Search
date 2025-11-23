'use client';

import Image from 'next/image';
import type { RankedListing } from '@/lib/ranker';
import styles from './ResultCard.module.css';

interface ResultCardProps {
    listing: RankedListing;
    rank: number;
    showScore?: boolean;
}

export default function ResultCard({ listing, rank, showScore = false }: ResultCardProps) {
    const scorePercentage = Math.round(listing.relevanceScore * 100);

    // Determine score color
    const getScoreColor = (score: number) => {
        if (score >= 0.7) return styles.scoreHigh;
        if (score >= 0.5) return styles.scoreMedium;
        return styles.scoreLow;
    };

    return (
        <a
            href={listing.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.card} glass glass-hover`}
        >
            <div className={styles.rankBadge}>#{rank}</div>

            {showScore && (
                <div className={`${styles.scoreBadge} ${getScoreColor(listing.relevanceScore)}`}>
                    {scorePercentage}% match
                </div>
            )}

            <div className={styles.content}>
                {listing.imageUrl && (
                    <div className={styles.imageContainer}>
                        <Image
                            src={listing.imageUrl}
                            alt={listing.title}
                            width={120}
                            height={120}
                            className={styles.image}
                            onError={(e) => {
                                // Hide image on error
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                        />
                    </div>
                )}

                <div className={styles.details}>
                    <h3 className={styles.title}>{listing.title}</h3>

                    <div className={styles.metadata}>
                        {listing.price && (
                            <div className={styles.metaItem}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="12" y1="1" x2="12" y2="23" />
                                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                                </svg>
                                <span className={styles.price}>{listing.price}</span>
                            </div>
                        )}

                        {listing.location && (
                            <div className={styles.metaItem}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                    <circle cx="12" cy="10" r="3" />
                                </svg>
                                <span>{listing.location}</span>
                            </div>
                        )}

                        {listing.timePosted && (
                            <div className={styles.metaItem}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                                <span>{listing.timePosted}</span>
                            </div>
                        )}

                        {listing.seller && (
                            <div className={styles.metaItem}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                                <span>{listing.seller}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className={styles.arrow}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                </svg>
            </div>
        </a>
    );
}
