import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Haraj Search - Smart Search for Haraj.com.sa',
    description: 'Powerful search engine with intelligent ranking for Haraj.com.sa marketplace',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
