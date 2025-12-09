/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useCallback, useMemo, useState } from "react";
import { z } from "zod";
import {
  useLayerStore,
} from "@/lib/ui-builder/store/layer-store";
import { Button } from "@/components/ui/button";
import AutoForm from "@/components/ui/auto-form";
import { addDefaultValues } from "@/lib/ui-builder/store/schema-utils";
import { ComponentLayer } from "@/components/ui/ui-builder/types";
import { exportToInlineHTML } from "@/lib/ui-builder/utils/export-utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExportHtmlPanel } from "./components/export-html-panel";

export const ConfigPanel = () => {
  const {
    selectedPageId,
    findLayerById,
    removeLayer,
    duplicateLayer,
    updateLayer,
    pages,
  } = useLayerStore();

  

  const selectedLayer = findLayerById(selectedPageId) as ComponentLayer;

  const handleDeleteLayer = useCallback(
    (layerId: string) => {
      removeLayer(layerId);
    },
    [removeLayer]
  );

  const handleDuplicateLayer = useCallback(() => {
    if (selectedLayer) {
      duplicateLayer(selectedLayer.id);
    }
  }, [selectedLayer, duplicateLayer]);

  const handleUpdateLayerProps = useCallback(
    (
      id: string,
      props: Record<string, any>,
      rest?: Omit<ComponentLayer, "props" | "children">
    ) => {
      updateLayer(id, props, rest);
    },
    [updateLayer]
  );

  const handleInlineExport = useCallback(() => {
    exportToInlineHTML();
  }, []);

  const [activeTab, setActiveTab] = useState('properties');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col h-full"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="export">Export</TabsTrigger>
        </TabsList>
        
        <TabsContent value="properties" className="flex-1 overflow-auto">
          {selectedLayer ? (
            <PageLayerForm
              selectedLayer={selectedLayer}
              removeLayer={handleDeleteLayer}
              duplicateLayer={handleDuplicateLayer}
              updateLayerProps={handleUpdateLayerProps}
              allowDelete={pages.length > 1}
              handleInlineExport={handleInlineExport}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground p-4">
              Select a layer to edit its properties
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="export" className="flex-1 overflow-auto">
          <ExportHtmlPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
};

interface PageLayerFormProps {
  selectedLayer: ComponentLayer;
  removeLayer: (id: string) => void;
  duplicateLayer: (id: string) => void;
  updateLayerProps: (
    id: string,
    props: Record<string, any>,
    rest?: Omit<ComponentLayer, "props" | "children">
  ) => void;
  allowDelete: boolean;
  handleInlineExport: () => void;
}

const PageLayerForm: React.FC<PageLayerFormProps> = ({
  selectedLayer,
  removeLayer,
  duplicateLayer,
  updateLayerProps,
  allowDelete,
  handleInlineExport,
}) => {

  const schema = useMemo(() => z.object({
    name: z.string().min(1, "Name is required"),
  }), []);

  const handleSetValues = useCallback(
    (data: Partial<z.infer<typeof schema>>) => {
      const { name } = data;

      // Merge the changed fields into the existing layer
      const mergedValues = { ...selectedLayer, name, props: { } };
      const { props, ...rest } = mergedValues;

      updateLayerProps(selectedLayer.id, props, rest);
    },
    [selectedLayer, updateLayerProps]
  );

  const formSchema = useMemo(() => addDefaultValues(schema, {
    name: selectedLayer.name,
  }), [selectedLayer, schema]);

  const values = useMemo(() => ({
    name: selectedLayer.name,
  }), [selectedLayer]);

  const fieldConfig = useMemo(() => ({
    name: {
      inputProps: {
        value: selectedLayer.name,
        // defaultValue: selectedLayer.name,
      },
    },
  }), [selectedLayer]);

  const handleDuplicateLayer = useCallback(() => {
    duplicateLayer(selectedLayer.id);
  }, [selectedLayer, duplicateLayer]);

  const handleRemoveLayer = useCallback(() => {
    removeLayer(selectedLayer.id);
  }, [selectedLayer, removeLayer]);

  const tabs = useMemo(() => [
    {
      title: "Page",
      content: (
        <AutoForm
          formSchema={formSchema}
          onValuesChange={handleSetValues}
          values={values}
          fieldConfig={fieldConfig}
        >
          <Button
            type="button"
            variant="secondary"
            className="mt-4 w-full"
            onClick={handleDuplicateLayer}
          >
            Duplicate Page
          </Button>
          {allowDelete && (
            <Button
              type="button"
              variant="destructive"
              className="mt-4 w-full"
              onClick={handleRemoveLayer}
            >
              Delete Page
            </Button>
          )}
        </AutoForm>
      )
    },
    {
      title: "Export",
      content: (
        <div className="py-2 px-4 gap-2 flex flex-col">
          <Button 
            onClick={handleInlineExport}
            className="w-full"
          >
            Export to Inline HTML
          </Button>
        </div>
      )
    }
  ], [selectedLayer, handleDuplicateLayer, handleRemoveLayer, handleInlineExport, formSchema, handleSetValues, values, fieldConfig, allowDelete]);

  return (
    <div className="flex flex-col gap-4">
      <div className="tabs">
        <div className="tab-content">
          {tabs.map((tab, index) => (
            <div key={index} className={`tab-pane ${index === 0 ? 'active' : ''}`}>
              {tab.content}
            </div>
          ))}
        </div>
        <div className="tabs flex flex-wrap gap-2">
          {tabs.map((tab, index) => (
            <div key={index} className={`tab ${index === 0 ? 'tab-active' : ''}`}>{tab.title}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PageLayerForm;
