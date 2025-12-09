import { useLayerStore } from "@/lib/ui-builder/store/layer-store";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";
import { renderLayers } from "@/components/ui/ui-builder/layer-renderer";
import { downloadHTML } from "@/lib/ui-builder/utils/download-utils";

export const exportToInlineHTML = async (): Promise<void> => {
  const layers = useLayerStore.getState().layers;
  const registry = useEditorStore.getState().registry;
  
  const html = renderLayers({
    layers,
    registry,
    className: "",
    variables: [],
    editorConfig: {}
  });

  downloadHTML(html, "exported-ui.html");
};
