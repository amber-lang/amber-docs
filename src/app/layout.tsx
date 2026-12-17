import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import localFont from 'next/font/local'
import { ThemeProvider } from '@/contexts/ThemeContext'
import SidebarProvider from '@/contexts/DocumentContext/SidebarProvider'
import VersionProvider from '@/contexts/VersionContext/VersionProvider'
import config from '@/../config.json'
import ThemeScript from '@/contexts/ThemeContext/ThemeScript'
import ThemeStyles from '@/contexts/ThemeContext/ThemeStyles'
import { defaultThemeConfig } from '@/contexts/ThemeContext/config'

const inter = Inter({ subsets: ['latin'], display: 'swap' })
const calSans = localFont({
    src: '../../node_modules/cal-sans/fonts/webfonts/CalSans-SemiBold.woff2',
    weight: '600',
    style: 'normal',
    display: 'swap',
    variable: '--font-cal-sans',
})

export const metadata: Metadata = {
    title: 'Amber Documentation',
    description: 'Documentation for Amber programming language',
    openGraph: {
        title: 'Amber Documentation',
        siteName: 'Documentation for Amber programming language',
        type: 'website',
        images: [
            {
                url: 'https://docs.amber-lang.com/og.jpeg'
            }
        ]
    }
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className={calSans.variable} suppressHydrationWarning>
            <head>
                <link rel='icon' href='/internal/favicon.png' />
                <meta name='view-transition' content='same-origin' />
                <ThemeScript />
                <ThemeStyles theme={defaultThemeConfig()} />
            </head>
            <body className={inter.className}>
                <ThemeProvider>
                    <SidebarProvider>
                        <VersionProvider version={config.defaultVersion}>
                            <main>
                                {children}
                            </main>
                        </VersionProvider>
                    </SidebarProvider>
                </ThemeProvider>
            </body>
        </html>
    )
}
