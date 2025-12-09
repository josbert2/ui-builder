export type ModalTemplateId = 'basic' | 'confirm' | 'fullscreen';

export type ModalTemplate = {
  id: ModalTemplateId;
  name: string;
  description: string;
  react: string;
  html: string;
};

const REACT_IMPORTS = `import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";`;

const BASIC_REACT = `${REACT_IMPORTS}

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="default">Open modal</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Dialog title</DialogTitle>
          <DialogDescription>
            Short explanation about the modal purpose.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <p className="text-sm text-muted-foreground">Your content here...</p>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`;

const CONFIRM_REACT = `${REACT_IMPORTS}

export default function ConfirmExample() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">Delete item</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Delete item</DialogTitle>
          <DialogDescription>
            This action cannot be undone. Are you sure you want to delete this item?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="button" variant="destructive">Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`;

const FULLSCREEN_REACT = `${REACT_IMPORTS}

export default function FullscreenExample() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="default">Open fullscreen</Button>
      </DialogTrigger>
      <DialogContent className="max-w-[90vw] h-[90vh]">
        <DialogHeader>
          <DialogTitle>Fullscreen modal</DialogTitle>
          <DialogDescription>
            Use this for complex forms or large previews.
          </DialogDescription>
        </DialogHeader>
        <div className="h-full overflow-auto py-4">
          <p className="text-sm text-muted-foreground">Big content here...</p>
        </div>
        <DialogFooter>
          <Button type="button" variant="secondary">Close</Button>
          <Button type="button">Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`;

const BASIC_HTML = `<!-- Basic Modal (structure only) -->
<button class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">Open modal</button>
<div class="fixed inset-0 z-50 hidden data-[state=open]:flex items-center justify-center">
  <div class="fixed inset-0 bg-black/50" aria-hidden="true"></div>
  <div role="dialog" aria-modal="true" class="relative z-50 w-full sm:max-w-[425px] rounded-lg border bg-background p-6 shadow-lg">
    <div class="flex flex-col space-y-1 text-center sm:text-left">
      <h2 class="text-lg font-semibold leading-none tracking-tight">Dialog title</h2>
      <p class="text-sm text-muted-foreground">Short explanation about the modal purpose.</p>
    </div>
    <div class="grid gap-4 py-4">
      <p class="text-sm text-muted-foreground">Your content here...</p>
    </div>
    <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
      <button class="inline-flex items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 text-sm">Close</button>
    </div>
  </div>
</div>`;

const CONFIRM_HTML = `<!-- Confirm Modal (structure only) -->
<button class="inline-flex items-center justify-center rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 px-4 py-2 text-sm">Delete item</button>
<div class="fixed inset-0 z-50 hidden data-[state=open]:flex items-center justify-center">
  <div class="fixed inset-0 bg-black/50" aria-hidden="true"></div>
  <div role="dialog" aria-modal="true" class="relative z-50 w-full sm:max-w-[425px] rounded-lg border bg-background p-6 shadow-lg">
    <div class="flex flex-col space-y-1 text-center sm:text-left">
      <h2 class="text-lg font-semibold leading-none tracking-tight">Delete item</h2>
      <p class="text-sm text-muted-foreground">This action cannot be undone. Are you sure you want to delete this item?</p>
    </div>
    <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4">
      <button class="inline-flex items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 text-sm">Cancel</button>
      <button class="inline-flex items-center justify-center rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 px-4 py-2 text-sm">Delete</button>
    </div>
  </div>
</div>`;

const FULLSCREEN_HTML = `<!-- Fullscreen Modal (structure only) -->
<button class="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">Open fullscreen</button>
<div class="fixed inset-0 z-50 hidden data-[state=open]:flex items-center justify-center">
  <div class="fixed inset-0 bg-black/50" aria-hidden="true"></div>
  <div role="dialog" aria-modal="true" class="relative z-50 w-[90vw] h-[90vh] rounded-lg border bg-background p-6 shadow-lg overflow-auto">
    <div class="flex flex-col space-y-1 text-center sm:text-left">
      <h2 class="text-lg font-semibold leading-none tracking-tight">Fullscreen modal</h2>
      <p class="text-sm text-muted-foreground">Use this for complex forms or large previews.</p>
    </div>
    <div class="h-full overflow-auto py-4">
      <p class="text-sm text-muted-foreground">Big content here...</p>
    </div>
    <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
      <button class="inline-flex items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 text-sm">Close</button>
      <button class="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 text-sm">Save changes</button>
    </div>
  </div>
</div>`;

export const MODAL_TEMPLATES: ModalTemplate[] = [
  { id: 'basic', name: 'Basic', description: 'Title, description, content and close button', react: BASIC_REACT, html: BASIC_HTML },
  { id: 'confirm', name: 'Confirm', description: 'Danger action with Cancel / Confirm', react: CONFIRM_REACT, html: CONFIRM_HTML },
  { id: 'fullscreen', name: 'Fullscreen', description: 'Large modal for complex content', react: FULLSCREEN_REACT, html: FULLSCREEN_HTML },
];

// --------- Builder Layer Templates ---------
import { ComponentLayer } from '@/components/ui/ui-builder/types';
import { createId } from '@/lib/ui-builder/store/layer-utils';

function textLayer(text: string): ComponentLayer {
  return {
    id: createId(),
    type: 'span',
    name: 'Text',
    props: {},
    children: text,
  };
}

function buttonLayer(text: string, variant: 'default' | 'destructive' | 'outline' = 'default'): ComponentLayer {
  return {
    id: createId(),
    type: 'Button',
    name: 'Button',
    props: { variant },
    children: text,
  } as unknown as ComponentLayer;
}

// Just the modal content card (no backdrop/overlay)
const modalBase = (contentChildren: ComponentLayer[], dialogClass = 'w-full sm:max-w-[425px] rounded-lg border bg-background p-6 shadow-lg'): ComponentLayer => ({
  id: createId(),
  type: 'div',
  name: 'Modal Content',
  props: { className: dialogClass },
  children: contentChildren,
});

export function buildModalLayer(template: ModalTemplateId): ComponentLayer {
  if (template === 'confirm') {
    return modalBase([
      {
        id: createId(),
        type: 'div',
        name: 'Header',
        props: { className: 'flex flex-col space-y-1 text-center sm:text-left' },
        children: [
          { id: createId(), type: 'h2', name: 'Title', props: { className: 'text-lg font-semibold leading-none tracking-tight' }, children: 'Delete item' },
          { id: createId(), type: 'p', name: 'Description', props: { className: 'text-sm text-muted-foreground' }, children: 'This action cannot be undone. Are you sure you want to delete this item?' },
        ],
      },
      {
        id: createId(),
        type: 'div',
        name: 'Footer',
        props: { className: 'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-4' },
        children: [
          buttonLayer('Cancel', 'outline'),
          buttonLayer('Delete', 'destructive'),
        ],
      },
    ]);
  }

  if (template === 'fullscreen') {
    return modalBase([
      {
        id: createId(),
        type: 'div',
        name: 'Header',
        props: { className: 'flex flex-col space-y-1 text-center sm:text-left' },
        children: [
          { id: createId(), type: 'h2', name: 'Title', props: { className: 'text-lg font-semibold leading-none tracking-tight' }, children: 'Fullscreen modal' },
          { id: createId(), type: 'p', name: 'Description', props: { className: 'text-sm text-muted-foreground' }, children: 'Use this for complex forms or large previews.' },
        ],
      },
      {
        id: createId(),
        type: 'div',
        name: 'Body',
        props: { className: 'h-full overflow-auto py-4' },
        children: [textLayer('Big content here...')],
      },
      {
        id: createId(),
        type: 'div',
        name: 'Footer',
        props: { className: 'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2' },
        children: [
          buttonLayer('Close', 'outline'),
          buttonLayer('Save changes', 'default'),
        ],
      },
    ], 'w-[90vw] h-[90vh] rounded-lg border bg-background p-6 shadow-lg overflow-auto');
  }

  // default basic
  return modalBase([
    {
      id: createId(),
      type: 'div',
      name: 'Header',
      props: { className: 'flex flex-col space-y-1 text-center sm:text-left' },
      children: [
        { id: createId(), type: 'h2', name: 'Title', props: { className: 'text-lg font-semibold leading-none tracking-tight' }, children: 'Dialog title' },
        { id: createId(), type: 'p', name: 'Description', props: { className: 'text-sm text-muted-foreground' }, children: 'Short explanation about the modal purpose.' },
      ],
    },
    { id: createId(), type: 'div', name: 'Content', props: { className: 'grid gap-4 py-4' }, children: [textLayer('Your content here...')] },
    { id: createId(), type: 'div', name: 'Footer', props: { className: 'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2' }, children: [buttonLayer('Close', 'outline')] },
  ]);
}
