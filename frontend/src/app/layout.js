import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Mobilee Qatar | Mobiles, Accessories, Electronics & Services',
  description: 'Mobiles, Accessories, Electronics & Repair Services – Delivered Across Qatar'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="home-page">
        <StoreProvider>
          <Header />
          {children}
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
