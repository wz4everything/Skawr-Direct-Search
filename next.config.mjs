/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'haraj.com.sa',
            },
            {
                protocol: 'https',
                hostname: '**.haraj.com.sa',
            },
        ],
    },
};

export default nextConfig;
