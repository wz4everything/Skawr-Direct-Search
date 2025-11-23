'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import ResultCard from '@/components/ResultCard';
import type { RankedListing } from '@/lib/ranker';
import styles from './page.module.css';
import './globals.css';

export default function Home() {
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<RankedListing[]>([]);
    const [displayCount, setDisplayCount] = useState(10);
    const [currentQuery, setCurrentQuery] = useState('');
    const [error, setError] = useState('');

    const handleSearch = async (query: string) => {
        setIsLoading(true);
        setError('');
        setCurrentQuery(query);
        setResults([]);
        setDisplayCount(10);

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

            if (!response.ok) {
                throw new Error('Search failed');
            }

            const data = await response.json();

            if (data.error) {
                setError(data.error);
            } else {
                setResults(data.results || []);
            }
        } catch (err) {
            setError('Failed to fetch results. Please try again.');
            console.error('Search error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLoadMore = () => {
        setDisplayCount(prev => Math.min(prev + 1, results.length));
    };

    const displayedResults = results.slice(0, displayCount);
    const hasMore = displayCount < results.length;

    return (
        <main className={styles.main}>
            <div className="container">
                <SearchBar onSearch={handleSearch} isLoading={isLoading} />

                {error && (
                    <div className={styles.error}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <p>{error}</p>
                    </div>
                )}

                {isLoading && (
                    <div className={styles.loadingContainer}>
                        <div className="spinner" />
                        <p className={styles.loadingText}>
                            Searching Haraj.com.sa and ranking results...
                        </p>
                    </div>
                )}

                {!isLoading && results.length > 0 && (
                    <div className={styles.resultsContainer}>
                        <div className={styles.resultsHeader}>
                            <h2 className={styles.resultsTitle}>
                                Search Results for <span className="gradient-text">"{currentQuery}"</span>
                            </h2>
                            <p className={styles.resultsCount}>
                                Showing {displayedResults.length} of {results.length} results
                            </p>
                        </div>

                        <div className={styles.results}>
                            {displayedResults.map((listing, index) => (
                                <ResultCard
                                    key={listing.id}
                                    listing={listing}
                                    rank={index + 1}
                                    showScore={true}
                                />
                            ))}
                        </div>

                        {hasMore && (
                            <div className={styles.loadMoreContainer}>
                                <button
                                    onClick={handleLoadMore}
                                    className={`btn btn-primary ${styles.loadMoreButton}`}
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="6 9 12 15 18 9" />
                                    </svg>
                                    Load More ({results.length - displayCount} remaining)
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {!isLoading && !error && results.length === 0 && currentQuery && (
                    <div className={styles.noResults}>
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                        <h3>No results found</h3>
                        <p>Try adjusting your search query or use different keywords</p>
                    </div>
                )}
            </div>

            <footer className={styles.footer}>
                <p>
                    Powered by intelligent ranking algorithm • Data from{' '}
                    <a href="https://haraj.com.sa" target="_blank" rel="noopener noreferrer">
                        Haraj.com.sa
                    </a>
                </p>
            </footer>
        </main>
    );
}
