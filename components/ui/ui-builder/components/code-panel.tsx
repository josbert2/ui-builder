"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useLayerStore,
} from "@/lib/ui-builder/store/layer-store";
import { ComponentLayer } from '../types';
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";
import { pageLayerToCode, pageLayerToHtml, pageLayerToComponentHtml } from "@/components/ui/ui-builder/internal/utils/templates";
import { CodeBlock } from "@/components/ui/ui-builder/components/codeblock";
import { cn } from "@/lib/utils";
import { useMemo, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "../../label";
import { MODAL_TEMPLATES, ModalTemplateId } from "@/components/ui/ui-builder/internal/utils/modal-templates";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export function CodePanel({className}: {className?: string}) {
  const componentRegistry = useEditorStore((state) => state.registry);
  const selectedPageId = useLayerStore( state => state.selectedPageId);
  const findLayerById = useLayerStore( state => state.findLayerById);
  const variables = useLayerStore( state => state.variables);

  const page = findLayerById(selectedPageId) as ComponentLayer;
  const codeBlocks = useMemo(() => {
    // Create separate serialized data for variables and layers
    const serializedVariables = variables.map(v => ({
      id: v.id,
      name: v.name,
      type: v.type,
      defaultValue: v.defaultValue
    }));

    return {
      react: pageLayerToCode(page, componentRegistry, variables),
      variables: JSON.stringify(
        serializedVariables,
        (key, value) => (typeof value === "function" ? undefined : value),
        2
      ),
      layers: JSON.stringify(
        page,
        (key, value) => (typeof value === "function" ? undefined : value),
        2
      ),
    };
  }, [page, componentRegistry, variables]);

  // Generate plain HTML from the current layer tree (classes preserved)
  const htmlPlain = useMemo(() => page ? pageLayerToHtml(page, componentRegistry, variables) : "", [page, componentRegistry, variables]);
  
  // Generate component HTML (custom components as-is, not converted to primitives)
  const htmlComponent = useMemo(() => page ? pageLayerToComponentHtml(page, componentRegistry, variables) : "", [page, componentRegistry, variables]);

  return <CodeContent codeBlocks={codeBlocks} htmlPlain={htmlPlain} htmlComponent={htmlComponent} className={className} />;
}

const CodeContent = ({
  codeBlocks,
  className,
  htmlPlain,
  htmlComponent,
}: {
  codeBlocks: Record<"react" | "variables" | "layers", string>;
  className?: string;
  htmlPlain: string;
  htmlComponent: string;
}) => {
  const [htmlInline, setHtmlInline] = useState("");
  const [isInlining, setIsInlining] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<ModalTemplateId>(MODAL_TEMPLATES[0].id);
  const selectedTemplate = useMemo(() => MODAL_TEMPLATES.find(t => t.id === selectedTemplateId)!, [selectedTemplateId]);
  const [templateInline, setTemplateInline] = useState("");
  const [isInliningTemplate, setIsInliningTemplate] = useState(false);

  const handleInline = useCallback(async () => {
    try {
      setIsInlining(true);
      setHtmlInline("");
      // Wrap the plain HTML into a minimal document so Tailwind can be processed server-side
      const doc = `<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"></head><body>${htmlPlain}</body></html>`;
      const res = await fetch("/api/inline-html", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: doc, data: {} }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to inline HTML");
      setHtmlInline(json.html || "");
    } catch (e) {
      setHtmlInline("Error inlining HTML. Check console for details.");
      // eslint-disable-next-line no-console
      console.error(e);
    } finally {
      setIsInlining(false);
    }
  }, [htmlPlain]);

  const handleInlineTemplate = useCallback(async () => {
    try {
      setIsInliningTemplate(true);
      setTemplateInline("");
      const wrapper = `<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"></head><body>${selectedTemplate.html}</body></html>`;
      const res = await fetch("/api/inline-html", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: wrapper, data: {} }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to inline HTML");
      setTemplateInline(json.html || "");
    } catch (e) {
      setTemplateInline("Error inlining template HTML. Check console for details.");
      // eslint-disable-next-line no-console
      console.error(e);
    } finally {
      setIsInliningTemplate(false);
    }
  }, [selectedTemplate]);

  const copyToClipboard = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch (e) { console.error("Copy failed", e); }
  }, []);

  return (
    <Tabs defaultValue="react" className={cn("w-full overflow-hidden", className)}>
      <TabsList className="grid w-full grid-cols-7">
        <TabsTrigger value="react">React</TabsTrigger>
        <TabsTrigger value="html-component">Component HTML</TabsTrigger>
        <TabsTrigger value="html-plain">HTML</TabsTrigger>
        <TabsTrigger value="serialized">Serialized</TabsTrigger>
        <TabsTrigger value="html-inline">HTML (Inline)</TabsTrigger>
        <TabsTrigger value="style-inline">Style Inline</TabsTrigger>
        <TabsTrigger value="templates">Templates</TabsTrigger>
      </TabsList>
      <TabsContent value="react">
        <div className="relative">
          <div className="overflow-auto max-h-[400px] w-full">
            <CodeBlock language="tsx" value={codeBlocks.react} />
          </div>
        </div>
      </TabsContent>
      <TabsContent value="html-component">
        <div className="relative">
          <div className="overflow-auto max-h-[400px] w-full">
            <CodeBlock language="html" value={htmlComponent} />
          </div>
        </div>
      </TabsContent>
      <TabsContent value="html-plain">
        <div className="relative">
          <div className="overflow-auto max-h-[400px] w-full">
            <CodeBlock language="html" value={htmlPlain} />
          </div>
        </div>
      </TabsContent>
      <TabsContent value="serialized">
        <div className="space-y-4">
          {codeBlocks.variables!=='[]' && (
          <div className="relative">
            <Label>Variables</Label>
            <div className="overflow-auto max-h-[200px] w-full">
              <CodeBlock language="json" value={codeBlocks.variables} />
            </div>
          </div>
          )}
          <div className="relative">
            <Label>Layers</Label>
            <div className="overflow-auto max-h-[200px] w-full">
              <CodeBlock language="json" value={codeBlocks.layers} />
            </div>
          </div>
        </div>
      </TabsContent>
      <TabsContent value="html-inline">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleInline} disabled={isInlining}>
              {isInlining ? "Inlining…" : "Inline CSS"}
            </Button>
          </div>
          <div className="overflow-auto max-h-[400px] w-full">
            <CodeBlock language="html" value={htmlInline || "/* Click 'Inline CSS' to generate HTML with inline styles */"} />
          </div>
        </div>
      </TabsContent>
      <TabsContent value="style-inline">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleInline} disabled={isInlining}>
              {isInlining ? "Inlining…" : "Generate Inline Styles"}
            </Button>
          </div>
          <div className="overflow-auto max-h-[400px] w-full">
            <CodeBlock language="html" value={htmlInline || "/* Click 'Generate Inline Styles' to create HTML with inline CSS */"} />
          </div>
        </div>
      </TabsContent>
      <TabsContent value="templates">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div className="md:col-span-2">
              <Label className="mb-1 block">Modal template</Label>
              <Select value={selectedTemplateId} onValueChange={(v) => setSelectedTemplateId(v as ModalTemplateId)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  {MODAL_TEMPLATES.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">{selectedTemplate.description}</p>
            </div>
            <div className="flex gap-2 justify-end">
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(selectedTemplate.react)}>Copy React</Button>
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(selectedTemplate.html)}>Copy HTML</Button>
              <Button size="sm" onClick={handleInlineTemplate} disabled={isInliningTemplate}>{isInliningTemplate ? "Inlining…" : "Inline CSS"}</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>React</Label>
              <div className="overflow-auto max-h-[300px] w-full">
                <CodeBlock language="tsx" value={selectedTemplate.react} />
              </div>
            </div>
            <div>
              <Label>HTML</Label>
              <div className="overflow-auto max-h-[300px] w-full">
                <CodeBlock language="html" value={templateInline || selectedTemplate.html} />
              </div>
            </div>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
};
