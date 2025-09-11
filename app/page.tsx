import fs from 'fs';
import path from 'path';

function extractBody(html: string) {
  const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return match ? match[1] : html;
}

export default function Page() {
  const filePath = path.join(process.cwd(), 'index.html');
  const html = fs.readFileSync(filePath, 'utf8');
  const bodyHtml = extractBody(html);

  return (
    <div id="top" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: bodyHtml }} />
  );
}

