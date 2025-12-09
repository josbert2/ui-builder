'use client';

import { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLayerStore } from '@/lib/ui-builder/store/layer-store';
import { useEditorStore } from '@/lib/ui-builder/store/editor-store';
import { pageLayerToCode, pageLayerToHtml } from '@/components/ui/ui-builder/internal/utils/templates';

export function ExportHtmlPanel() {
  const [activeTab, setActiveTab] = useState('react');
  const [exportedHtml, setExportedHtml] = useState('');
  const [serializedHtml, setSerializedHtml] = useState('');
  const [inlineHtml, setInlineHtml] = useState('');
  const [jsonSchema, setJsonSchema] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInlining, setIsInlining] = useState(false);
  const [isInliningContent, setIsInliningContent] = useState(false);
  
  
  const { selectedPageId, findLayerById, variables } = useLayerStore();
  const { registry: componentRegistry } = useEditorStore();
  const selectedPage = findLayerById(selectedPageId);

  // Generate React code
  const reactCode = useMemo(() => {
    if (!selectedPage) return '';
    return pageLayerToCode(selectedPage, componentRegistry, variables);
  }, [selectedPage, componentRegistry, variables]);

  // Generate HTML code
  const htmlCode = useMemo(() => {
    if (!selectedPage) return '';
    return pageLayerToHtml(selectedPage, componentRegistry, variables);
  }, [selectedPage, componentRegistry, variables]);

  const buildHtmlTemplate = useCallback(() => {
    if (!selectedPage) return '';
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Component</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { padding: 1rem; }
  </style>
</head>
<body>
  <div class="p-6 max-w-2xl mx-auto bg-white rounded-lg shadow-md">
    <h1 class="text-2xl font-bold text-gray-800 mb-4">${selectedPage.name || 'Exported Component'}</h1>
    <p class="text-gray-600 mb-4">This is a preview of your exported component with Tailwind CSS classes.</p>
    <div class="p-4 bg-gray-50 rounded border border-gray-200">
      <p class="text-sm text-gray-500">Component content would be rendered here</p>
    </div>
  </div>
</body>
</html>`;
  }, [selectedPage]);

  const exportToHtml = useCallback(async () => {
    if (!selectedPage) return;
    setIsLoading(true);
    setExportedHtml('');
    try {
      setExportedHtml(buildHtmlTemplate());
    } catch (error) {
      console.error('Error generating HTML:', error);
      setExportedHtml('Error generating HTML. Check console for details.');
    } finally {
      setIsLoading(false);
    }
  }, [buildHtmlTemplate, selectedPage]);

  const inlineToSerialized = useCallback(async () => {
    if (!selectedPage) return;
    setIsInlining(true);
    setSerializedHtml('');
    try {
      const template = exportedHtml || buildHtmlTemplate();
      const res = await fetch('/api/inline-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: template, data: {} }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to inline HTML');
      setSerializedHtml(json.html || '');
    } catch (error) {
      console.error('Error inlining HTML:', error);
      setSerializedHtml('Error inlining HTML. Check console for details.');
    } finally {
      setIsInlining(false);
    }
  }, [buildHtmlTemplate, exportedHtml, selectedPage]);

  const inlineContentToHtml = useCallback(async () => {
    if (!selectedPage) return;
    setIsInliningContent(true);
    setInlineHtml('');
    try {
      // Use the generated HTML code and convert to inline styles
      const html = htmlCode || pageLayerToHtml(selectedPage, componentRegistry, variables);
      
      const res = await fetch('/api/inline-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html, data: {} }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to inline HTML');
      setInlineHtml(json.html || '');
    } catch (error) {
      console.error('Error inlining content:', error);
      setInlineHtml('Error inlining HTML. Check console for details.');
    } finally {
      setIsInliningContent(false);
    }
  }, [selectedPage, htmlCode, componentRegistry, variables]);

  const exportToJson = useCallback(() => {
    if (!selectedPage) return;
    setJsonSchema('');
    try {
      // Export the component layer as JSON schema
      const schema = JSON.stringify(selectedPage, null, 2);
      setJsonSchema(schema);
    } catch (error) {
      console.error('Error generating JSON:', error);
      setJsonSchema('Error generating JSON. Check console for details.');
    }
  }, [selectedPage]);

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Export HTML</h3>
        <Button 
          onClick={exportToHtml} 
          disabled={isLoading}
          size="sm"
        >
          {isLoading ? 'Exporting...' : 'Export HTML'}
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="react">React</TabsTrigger>
          <TabsTrigger value="html">HTML</TabsTrigger>
          <TabsTrigger value="serialized">Serialized</TabsTrigger>
          <TabsTrigger value="inline">Inline (Style)</TabsTrigger>
          <TabsTrigger value="json">JSON</TabsTrigger>
        </TabsList>
        
        <TabsContent value="react" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              {reactCode && (
                <Button 
                  onClick={() => navigator.clipboard.writeText(reactCode)} 
                  size="sm"
                >
                  Copy React Code
                </Button>
              )}
            </div>
            
            <Textarea
              value={reactCode}
              readOnly
              className="h-64 font-mono text-xs"
              placeholder="React component code will appear here..."
            />
          </div>
        </TabsContent>
        
        <TabsContent value="html" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              {htmlCode && (
                <Button 
                  onClick={() => navigator.clipboard.writeText(htmlCode)} 
                  size="sm"
                >
                  Copy HTML Code
                </Button>
              )}
            </div>

            <Textarea
              value={htmlCode}
              readOnly
              className="h-64 font-mono text-xs"
              placeholder="HTML code will appear here..."
            />
          </div>
        </TabsContent>

        <TabsContent value="serialized" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button onClick={inlineToSerialized} size="sm" disabled={isInlining}>
                {isInlining ? 'Inlinning…' : 'Inline CSS'}
              </Button>
              {!exportedHtml && (
                <Button onClick={exportToHtml} size="sm" variant="outline" disabled={isLoading}>
                  {isLoading ? 'Generating…' : 'Generate HTML'}
                </Button>
              )}
            </div>

            <Textarea
              value={serializedHtml}
              readOnly
              className="h-64 font-mono text-xs"
              placeholder="Serialized (inlined) HTML will appear here..."
            />

            {serializedHtml && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Preview</h4>
                <div 
                  className="border rounded p-4 bg-white"
                  dangerouslySetInnerHTML={{ __html: serializedHtml }}
                />
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="inline" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button onClick={inlineContentToHtml} size="sm" disabled={isInliningContent}>
                {isInliningContent ? 'Converting…' : 'Generate Inline HTML'}
              </Button>
            </div>

            <Textarea
              value={inlineHtml}
              readOnly
              className="h-64 font-mono text-xs"
              placeholder="Component HTML with inline styles will appear here..."
            />

            {inlineHtml && (
              <div className="mt-4">
                <h4 className="text-sm font-medium mb-2">Preview</h4>
                <div 
                  className="border rounded p-4 bg-white"
                  dangerouslySetInnerHTML={{ __html: inlineHtml }}
                />
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="json" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button onClick={exportToJson} size="sm">
                Generate JSON Schema
              </Button>
              {jsonSchema && (
                <Button 
                  onClick={() => navigator.clipboard.writeText(jsonSchema)} 
                  size="sm" 
                  variant="outline"
                >
                  Copy to Clipboard
                </Button>
              )}
            </div>

            <Textarea
              value={jsonSchema}
              readOnly
              className="h-64 font-mono text-xs"
              placeholder="Component JSON schema will appear here..."
            />

            {jsonSchema && (
              <div className="rounded-md border p-4 bg-muted/20">
                <p className="text-sm text-muted-foreground">
                  💡 This JSON schema represents the component structure and can be used to recreate or analyze the component programmatically.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
