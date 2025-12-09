import { makeStylesInline } from '../packages/tailwind-to-inline';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Get the current file's directory in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function convertToInline() {
  try {
    // Path to your HTML template
    const templatePath = path.join(__dirname, 'email-template.html');
    
    // Template variables (if any)
    const templateData = {
      name: 'Usuario',
      url: 'https://ejemplo.com/detalles'
    };

    console.log('Procesando plantilla HTML...');
    
    // Convert to inline CSS
    const htmlWithInlineStyles = await makeStylesInline(templatePath, templateData);
    
    // Save the result
    const outputPath = path.join(__dirname, 'email-inline.html');
    fs.writeFileSync(outputPath, htmlWithInlineStyles);
    
    console.log('¡Listo! El HTML con estilos en línea se ha guardado en:', outputPath);
  } catch (error) {
    console.error('Error al convertir a estilos en línea:', error);
    if (error instanceof Error) {
      console.error('Detalles:', error.message);
      console.error(error.stack);
    }
  }
}

// Run the conversion
convertToInline();
