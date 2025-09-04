import SupabaseProvider from './supabase-provider';
import { PropsWithChildren } from 'react';
import '@/styles/globals.css';
import { ThemeProvider } from './theme-provider';
import HolyLoader from 'holy-loader';
import {HeroUIProvider} from "@heroui/react";

export const dynamic = 'force-dynamic';

export default function RootLayout({
  // Layouts must accept a children prop.
  // This will be populated with nested layouts or pages
  children
}: PropsWithChildren) {
  return (
    <html lang="en">
      <HolyLoader
        color="hsl(var(--primary))"
        height="0.25rem"
        showSpinner={false}
        speed={150}
        easing="ease"
      />
      <head>
        <title>
          Finger Admin Dashboard by Raptor
        </title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* <!--  Social tags   --> */}
        <meta
          name="keywords"
          content="Finger POS, Finger ordering system, restaurant management system, QR ordering system, point of sale system, restaurant POS, food ordering system, admin dashboard, restaurant administration, Finger admin"
        />
        <meta name="description" content="Finger - Advanced POS and Online Ordering System Admin Dashboard. Streamline your restaurant operations with our comprehensive management solution." />
        {/* <!-- Schema.org markup for Google+ --> */}
        <meta itemProp="name" content="Finger - Restaurant POS & Ordering System" />
        <meta
          itemProp="description"
          content="Finger - Advanced POS and QR Ordering System Admin Dashboard by Raptor. Streamline your restaurant operations with our comprehensive management solution."
        />
        <meta
          itemProp="image"
          content="add link"
        />        {/* <!-- Twitter Card data --> */}
        <meta name="twitter:card" content="product" />
        <meta
          name="twitter:title"
          content="Finger POS & Ordering System Admin Dashboard - by Raptor"
        />
        <meta
          name="twitter:description"
          content="Finger - Advanced POS and QR Ordering System Admin Dashboard by Raptor. Streamline your restaurant operations with our comprehensive management solution."
        />
        <meta
          name="twitter:image"
          content="add link"
        />
        {/* <!-- Open Graph data --> */}
        <meta
          property="og:title"
          content="Finger POS & Ordering System Admin Dashboard - by Raptor"
        />
        <meta property="og:type" content="product" />
        <meta property="og:url" content="https://your-website.com" />
        <meta
          property="og:image"
          content="add link"
        />
        <meta
          property="og:description"
          content="Finger - Advanced POS and QR Ordering System Admin Dashboard by Raptor. Streamline your restaurant operations with our comprehensive management solution."
        />
        <meta
          property="og:site_name"
          content="Finger POS & Ordering System Admin Dashboard - by Raptor"
        />
        <link rel="canonical" href="https://your-website.com" />
        <link rel="icon" href="public/logo_svg/Finger_Logo.svg" />
      </head>
      <body id={'root'} className="loading bg-white">
        <HeroUIProvider>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SupabaseProvider>
            <main id="skip">{children}</main>
          </SupabaseProvider>
        </ThemeProvider>
        </HeroUIProvider>
      </body>
    </html>
  );
}
