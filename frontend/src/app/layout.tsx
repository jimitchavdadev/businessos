export const metadata = {
  title: 'BusinessOS — Small Business Operations',
  description: 'Connected sales, purchasing, inventory, staff, expenses, and cash summaries'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#090d16', color: '#e2e8f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
