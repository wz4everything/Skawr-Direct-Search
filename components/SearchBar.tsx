'use client';

import { useState, FormEvent } from 'react';
import styles from './SearchBar.module.css';

interface SearchBarProps {
    onSearch: (query: string) => void;
    isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
    const [query, setQuery] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.logoContainer}>
                <h1 className={styles.logo}>
                    <span className={styles.logoText}>Haraj</span>
                    <span className={styles.logoAccent}>Search</span>
                </h1>
                <p className={styles.tagline}>Smart Search for Haraj.com.sa</p>
            </div>

            <form onSubmit={handleSubmit} className={styles.searchForm}>
                <div className={styles.searchBox}>
                    <svg
                        className={styles.searchIcon}
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                    </svg>

                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for items on Haraj..."
                        className={styles.searchInput}
                        disabled={isLoading}
                        autoFocus
                    />

                    {isLoading && (
                        <div className={styles.loadingSpinner} />
                    )}
                </div>

                <div className={styles.buttonGroup}>
                    <button
                        type="submit"
                        className={`btn btn-primary ${styles.searchButton}`}
                        disabled={isLoading || !query.trim()}
                    >
                        {isLoading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            <div className={styles.suggestions}>
                {!isLoading && (
                    <>
                        <span className={styles.suggestionLabel}>Try:</span>
                        {['iPhone', 'PS5', 'سيارة', 'عقار'].map((suggestion) => (
                            <button
                                key={suggestion}
                                onClick={() => {
                                    setQuery(suggestion);
                                    onSearch(suggestion);
                                }}
                                className={styles.suggestionChip}
                            >
                                {suggestion}
                            </button>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
}
