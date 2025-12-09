import { renderToString } from 'react-dom/server';
import { makeStylesInline } from '../packages/tailwind-to-inline';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Get the current file's directory in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function exportComponentToHtml(
  component: React.ReactElement,
  outputPath: string
): Promise<string> {
  try {
    // 1. Create a temporary directory if it doesn't exist
    const tempDir = path.join(__dirname, '../../.temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // 2. Create a temporary HTML file with the component
    const tempHtmlPath = path.join(tempDir, 'component.html');
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Exported Component</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body>
        <div id="root">${renderToString(component)}</div>
      </body>
      </html>
    `;

    fs.writeFileSync(tempHtmlPath, htmlContent);

    // 3. Use makeStylesInline to process the HTML
    const htmlWithInlineStyles = await makeStylesInline(tempHtmlPath);

    // 4. Save the final HTML
    fs.writeFileSync(outputPath, htmlWithInlineStyles);

    // 5. Clean up (optional)
    fs.unlinkSync(tempHtmlPath);

    console.log(`✅ Component exported to: ${outputPath}`);
    return htmlWithInlineStyles;
  } catch (error) {
    console.error('Error exporting component to HTML:', error);
    throw error;
  }
}

// Example usage:
/*
import { Button } from '@/components/ui/button';

const MyComponent = () => (
  <div className="p-6 max-w-sm mx-auto bg-white rounded-xl shadow-md">
    <h2 className="text-xl font-medium text-black">Hello World</h2>
    <p className="text-gray-500">This is a test component with Tailwind CSS</p>
    <Button className="mt-4">Click me</Button>
  </div>
);

// Export the component to HTML
const outputPath = path.join(process.cwd(), 'exported-component.html');
await exportComponentToHtml(<MyComponent />, outputPath);
*/
