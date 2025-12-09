/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import template from "lodash.template";
import { hasLayerChildren } from "@/lib/ui-builder/store/layer-utils";
import { ComponentRegistry, ComponentLayer, Variable } from '@/components/ui/ui-builder/types';
import { isVariableReference } from '@/lib/ui-builder/utils/variable-resolver';

// Helper function to convert display name to valid JavaScript identifier
const toValidIdentifier = (input: string): string => {
  // Remove leading/trailing whitespace
  let identifier = input.trim();
  
  // If it's already a valid identifier, return as-is
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(identifier)) {
    return identifier;
  }
  
  // Replace spaces and special characters with camelCase
  identifier = identifier
    .replace(/[^a-zA-Z0-9_$]/g, ' ') // Replace special chars with spaces
    .split(' ')
    .filter(word => word.length > 0)
    .map((word, index) => {
      if (index === 0) {
        return word.charAt(0).toLowerCase() + word.slice(1);
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join('');
  
  // Ensure it starts with a letter, underscore, or dollar sign
  if (identifier && !/^[a-zA-Z_$]/.test(identifier)) {
    identifier = '_' + identifier;
  }
  
  // If empty or still invalid, provide a default
  if (!identifier || !/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(identifier)) {
    identifier = 'variable';
  }
  
  return identifier;
};

// Helper function to generate unique identifiers for variables
const generateVariableIdentifiers = (variables: Variable[]): Map<string, string> => {
  const identifierMap = new Map<string, string>();
  const usedIdentifiers = new Set<string>();
  
  variables.forEach(variable => {
    const baseIdentifier = toValidIdentifier(variable.name);
    let identifier = baseIdentifier;
    let counter = 1;
    
    // Ensure uniqueness
    while (usedIdentifiers.has(identifier)) {
      identifier = `${baseIdentifier}${counter}`;
      counter++;
    }
    
    usedIdentifiers.add(identifier);
    identifierMap.set(variable.id, identifier);
  });
  
  return identifierMap;
};

export const pageLayerToCode = (page: ComponentLayer, componentRegistry: ComponentRegistry, variables: Variable[] = []) => {
  const layers = page.children;
  const { mode, colorTheme, borderRadius, ...restOfProps } = page.props;
  
  // Generate unique identifiers for all variables
  const variableIdentifiers = generateVariableIdentifiers(variables);
  
  const pageProps = generatePropsString(restOfProps, variables, variableIdentifiers);
  const imports = new Set<string>();

  const collectImports = (layer: ComponentLayer) => {

    const componentDefinition = componentRegistry[layer.type];
    if (componentDefinition && componentDefinition.from) {
      imports.add(
        createFromString(componentDefinition.from, layer.type, componentDefinition.isFromDefaultExport)
        );
      if (hasLayerChildren(layer)) {
        layer.children.forEach(collectImports);
      }
    }
  };

  let code = "";

  if (Array.isArray(layers)) {
    layers.forEach(collectImports);
    code = layers.map((layer) => generateLayerCode(layer, 1, variables, variableIdentifiers)).join("\n");
  } else {
    code = `{"${ layers }"}`;
  }

  const importsString = Array.from(imports).join("\n");

  // Generate variable props interface
  const variablePropsInterface = generateVariablePropsInterface(variables, variableIdentifiers);
  const variablePropsParam = variables.length > 0 ? "{ variables }: PageProps" : "";

  const compiled = template(reactComponentTemplate);
  const finalCode = compiled({
    imports: importsString,
    variablePropsInterface,
    variablePropsParam,
    pageProps,
    children: code
      .split("\n")
      .map((line) => `    ${ line }`)
      .join("\n"),
  });

  return finalCode;

};

export const generateLayerCode = (layer: ComponentLayer, indent = 0, variables: Variable[] = [], variableIdentifiers?: Map<string, string>): string => {
  // Generate identifiers if not provided
  if (!variableIdentifiers && variables.length > 0) {
    variableIdentifiers = generateVariableIdentifiers(variables);
  }

  const indentation = "  ".repeat(indent);

  let childrenCode = "";
  if (hasLayerChildren(layer) && layer.children.length > 0) {
    childrenCode = layer.children
      .map((child) => generateLayerCode(child, indent + 1, variables, variableIdentifiers))
      .join("\n");
  }
  //else if children is a string, then we need render children as a text node
  else if (typeof layer.children === "string") {
    childrenCode = `${ indentation }${"  "}{${JSON.stringify(layer.children)}}`;
  }

  if (childrenCode) {
    return `${ indentation }<${ layer.type }${ generatePropsString(
      layer.props,
      variables,
      variableIdentifiers
    ) }>\n${ childrenCode }\n${ indentation }</${ layer.type }>`;
  } else {
    return `${ indentation }<${ layer.type }${ generatePropsString(layer.props, variables, variableIdentifiers) } />`;
  }
};

export const generatePropsString = (props: Record<string, any>, variables: Variable[] = [], variableIdentifiers?: Map<string, string>): string => {
  // Generate identifiers if not provided
  if (!variableIdentifiers && variables.length > 0) {
    variableIdentifiers = generateVariableIdentifiers(variables);
  }

  const propsArray = Object.entries(props)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => {
      let propValue;
      if (isVariableReference(value)) {
        // Find the variable by ID
        const variable = variables.find(v => v.id === value.__variableRef);
        if (variable && variableIdentifiers) {
          propValue = `{variables.${variableIdentifiers.get(variable.id)}}`;
        } else {
          // Fallback if variable not found
          propValue = `{undefined}`;
        }
      } else if (typeof value === "string") {
        propValue = `"${ value }"`;
      } else if (typeof value === "number") {
        propValue = `{${ value }}`;
      } else {
        propValue = `{${ JSON.stringify(value) }}`;
      }
      return `${ key }=${ propValue }`;
    });

  return propsArray.length > 0 ? ` ${ propsArray.join(" ") }` : "";
};

const generateVariablePropsInterface = (variables: Variable[], variableIdentifiers?: Map<string, string>): string => {
  if (variables.length === 0) return "";
  
  // Generate identifiers if not provided
  if (!variableIdentifiers) {
    variableIdentifiers = generateVariableIdentifiers(variables);
  }
  
  const variableTypes = variables.map(variable => {
    let tsType = 'any';
    switch (variable.type) {
      case 'string':
        tsType = 'string';
        break;
      case 'number':
        tsType = 'number';
        break;
      case 'boolean':
        tsType = 'boolean';
        break;
    }
    return `    ${variableIdentifiers!.get(variable.id)}: ${tsType};`;
  }).join('\n');

  return `interface PageProps {
  variables: {
${variableTypes}
  };
}

`;
};

const reactComponentTemplate =
  `import React from "react";
<%= imports %>

<%= variablePropsInterface %>const Page = (<%= variablePropsParam %>) => {
  return (
    <div<%= pageProps %>>
<%= children %>
    </div>
  );
};

export default Page;
`;

const createFromString = (from: string, layerType: string, isFromDefaultExport?: boolean) => {
  if (isFromDefaultExport) {
    return `import ${ layerType } from "${ from }";`;
  }
  return `import { ${ layerType } } from "${ from }";`;
};

// -----------------------------
// HTML generation (no React)
// -----------------------------

const HTML_VOID_TAGS = new Set([
  'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'
]);

const KNOWN_HTML_TAGS = new Set([
  'div','span','p','a','img','button','ul','ol','li','section','header','footer','main','nav','aside','article',
  'h1','h2','h3','h4','h5','h6','label','input','textarea','select','option','form'
]);

// Valid HTML attributes (for filtering React-only props)
const VALID_HTML_ATTRS = new Set([
  'id','class','style','title','alt','src','href','target','rel','type','name','value','placeholder',
  'disabled','readonly','required','checked','selected','multiple','min','max','step','pattern',
  'width','height','colspan','rowspan','data-*','aria-*','role'
]);

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const layerTypeToTag = (type: string): string => {
  const lower = type.toLowerCase();
  // Only convert to native HTML tag if it's a primitive element
  // Custom components like "Button" should become div with data-component
  if (KNOWN_HTML_TAGS.has(lower) && lower === type.toLowerCase()) {
    return lower;
  }
  return 'div';
};

const isValidHtmlAttr = (attrKey: string): boolean => {
  // Allow standard HTML attributes
  if (VALID_HTML_ATTRS.has(attrKey)) return true;
  // Allow data-* and aria-* attributes
  if (attrKey.startsWith('data-') || attrKey.startsWith('aria-')) return true;
  // Block React-specific props
  const reactOnlyProps = ['variant', 'size', 'asChild', 'defaultValue', 'onValueChange'];
  return !reactOnlyProps.includes(attrKey);
};

const propsToHtmlAttributes = (
  props: Record<string, any>,
  variables: Variable[] = [],
  variableIdentifiers?: Map<string, string>
): string => {
  const attrs: string[] = [];
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null) continue;
    const attrKey = key === 'className' ? 'class' : key;
    
    // Skip React-only props in HTML export
    if (!isValidHtmlAttr(attrKey) && attrKey !== 'class' && attrKey !== 'style') {
      continue;
    }
    
    let attrVal: string | undefined;
    if (isVariableReference(value)) {
      const variable = variables.find(v => v.id === (value as any).__variableRef);
      attrVal = variable ? `{{${toValidIdentifier(variable.name)}}}` : undefined;
    } else if (typeof value === 'string') {
      attrVal = value;
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      attrVal = String(value);
    } else if (typeof value === 'object') {
      if (attrKey === 'style') {
        try {
          const styleStr = Object.entries(value)
            .map(([k, v]) => `${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}:${v}`)
            .join(';');
          attrVal = styleStr;
        } catch {}
      }
    }
    if (attrVal !== undefined && attrVal !== '') {
      attrs.push(`${attrKey}="${escapeHtml(attrVal)}"`);
    }
  }
  return attrs.length ? ' ' + attrs.join(' ') : '';
};

export const generateLayerHtml = (
  layer: ComponentLayer,
  indent = 0,
  variables: Variable[] = [],
  variableIdentifiers?: Map<string, string>
): string => {
  const indentation = '  '.repeat(indent);
  const tag = layerTypeToTag(layer.type);
  const attrs = propsToHtmlAttributes(layer.props, variables, variableIdentifiers);
  const dataAttr = tag === 'div' && layer.type.toLowerCase() !== 'div'
    ? ` data-component="${escapeHtml(layer.type)}"`
    : '';
  let inner = '';
  if (Array.isArray(layer.children) && layer.children.length > 0) {
    inner = '\n' + (layer.children as ComponentLayer[])
      .map((ch) => generateLayerHtml(ch, indent + 1, variables, variableIdentifiers))
      .join('\n') + '\n' + indentation;
  } else if (typeof layer.children === 'string') {
    inner = escapeHtml(layer.children);
  }
  if (HTML_VOID_TAGS.has(tag)) {
    return `${indentation}<${tag}${attrs}${dataAttr} />`;
  }
  if (inner) {
    return `${indentation}<${tag}${attrs}${dataAttr}>${inner}</${tag}>`;
  }
  return `${indentation}<${tag}${attrs}${dataAttr}></${tag}>`;
};

export const pageLayerToHtml = (
  page: ComponentLayer,
  _componentRegistry: ComponentRegistry,
  variables: Variable[] = []
): string => {
  const { mode, colorTheme, borderRadius, ...restOfProps } = page.props || {};
  const containerAttrs = propsToHtmlAttributes(restOfProps, variables);
  let childrenHtml = '';
  if (Array.isArray(page.children)) {
    childrenHtml = (page.children as ComponentLayer[])
      .map((ch) => generateLayerHtml(ch, 1, variables))
      .join('\n');
  } else if (typeof page.children === 'string') {
    childrenHtml = '  ' + escapeHtml(page.children);
  }
  return `<div${containerAttrs}>
${childrenHtml}
</div>`;
};

// -----------------------------
// Component HTML generation (HTML with custom component tags, not converted to primitives)
// -----------------------------

const propsToComponentHtmlAttributes = (
  props: Record<string, any>,
  variables: Variable[] = [],
  variableIdentifiers?: Map<string, string>
): string => {
  const attrs: string[] = [];
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null) continue;
    // Keep all props including React-specific ones like variant, size, etc.
    const attrKey = key === 'className' ? 'class' : key;
    let attrVal: string | undefined;
    if (isVariableReference(value)) {
      const variable = variables.find(v => v.id === (value as any).__variableRef);
      attrVal = variable ? `{{${toValidIdentifier(variable.name)}}}` : undefined;
    } else if (typeof value === 'string') {
      attrVal = value;
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      attrVal = String(value);
    } else if (typeof value === 'object') {
      if (attrKey === 'style') {
        try {
          const styleStr = Object.entries(value)
            .map(([k, v]) => `${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}:${v}`)
            .join(';');
          attrVal = styleStr;
        } catch {}
      }
    }
    if (attrVal !== undefined && attrVal !== '') {
      attrs.push(`${attrKey}="${escapeHtml(attrVal)}"`);
    }
  }
  return attrs.length ? ' ' + attrs.join(' ') : '';
};

export const generateComponentHtml = (
  layer: ComponentLayer,
  indent = 0,
  variables: Variable[] = [],
  variableIdentifiers?: Map<string, string>
): string => {
  const indentation = '  '.repeat(indent);
  // Use component type as-is (Button, Badge, etc.)
  const tag = layer.type;
  const attrs = propsToComponentHtmlAttributes(layer.props, variables, variableIdentifiers);
  
  let inner = '';
  if (Array.isArray(layer.children) && layer.children.length > 0) {
    inner = '\n' + (layer.children as ComponentLayer[])
      .map((ch) => generateComponentHtml(ch, indent + 1, variables, variableIdentifiers))
      .join('\n') + '\n' + indentation;
  } else if (typeof layer.children === 'string') {
    inner = escapeHtml(layer.children);
  }
  
  if (HTML_VOID_TAGS.has(tag.toLowerCase())) {
    return `${indentation}<${tag}${attrs} />`;
  }
  if (inner) {
    return `${indentation}<${tag}${attrs}>${inner}</${tag}>`;
  }
  return `${indentation}<${tag}${attrs}></${tag}>`;
};

export const pageLayerToComponentHtml = (
  page: ComponentLayer,
  _componentRegistry: ComponentRegistry,
  variables: Variable[] = []
): string => {
  const { mode, colorTheme, borderRadius, ...restOfProps } = page.props || {};
  const containerAttrs = propsToComponentHtmlAttributes(restOfProps, variables);
  let childrenHtml = '';
  if (Array.isArray(page.children)) {
    childrenHtml = (page.children as ComponentLayer[])
      .map((ch) => generateComponentHtml(ch, 1, variables))
      .join('\n');
  } else if (typeof page.children === 'string') {
    childrenHtml = '  ' + escapeHtml(page.children);
  }
  return `<div${containerAttrs}>
${childrenHtml}
</div>`;
};
