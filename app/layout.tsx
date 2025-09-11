export const metadata = {
  title: 'Informe Técnico SLES 28%',
  description: 'Presentación con estilo verde translúcido en Next.js',
};

import './globals.css';
import ClientEnhancements from './components/ClientEnhancements';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        {children}
        <ClientEnhancements />
        <a href="#top" id="back-to-top" aria-label="Volver arriba">↑</a>
      </body>
    </html>
  );
}
