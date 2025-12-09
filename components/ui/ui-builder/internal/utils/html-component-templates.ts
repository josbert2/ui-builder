import { ComponentLayer } from '@/components/ui/ui-builder/types';
import { createId } from '@/lib/ui-builder/store/layer-utils';

export type HtmlComponentTemplateId = 
  | 'button'
  | 'badge'
  | 'img'
  | 'link'
  | 'heading'
  | 'paragraph'
  | 'list'
  | 'card'
  | 'hero-section'
  | 'feature-card'
  | 'pricing-card'
  | 'contact-form'
  | 'testimonial'
  | 'cta-banner'
  | 'stats-section'
  | 'footer';

export type HtmlComponentTemplate = {
  id: HtmlComponentTemplateId;
  name: string;
  description: string;
  category: 'sections' | 'cards' | 'forms' | 'content' | 'basic';
};

export const HTML_COMPONENT_TEMPLATES: HtmlComponentTemplate[] = [
  // Basic HTML Elements
  { id: 'button', name: 'Button', description: 'Styled button element', category: 'basic' },
  { id: 'badge', name: 'Badge', description: 'Label or tag badge', category: 'basic' },
  { id: 'img', name: 'Image', description: 'Image with placeholder', category: 'basic' },
  { id: 'link', name: 'Link', description: 'Anchor link element', category: 'basic' },
  { id: 'heading', name: 'Heading', description: 'H1-H6 heading text', category: 'basic' },
  { id: 'paragraph', name: 'Paragraph', description: 'Text paragraph', category: 'basic' },
  { id: 'list', name: 'List', description: 'Unordered list with items', category: 'basic' },
  { id: 'card', name: 'Card', description: 'Simple card container', category: 'basic' },
  // Sections & Templates
  { id: 'hero-section', name: 'Hero Section', description: 'Landing page hero with title and CTA', category: 'sections' },
  { id: 'feature-card', name: 'Feature Card', description: 'Card with icon, title and description', category: 'cards' },
  { id: 'pricing-card', name: 'Pricing Card', description: 'Pricing plan with features list', category: 'cards' },
  { id: 'contact-form', name: 'Contact Form', description: 'Form with name, email and message', category: 'forms' },
  { id: 'testimonial', name: 'Testimonial', description: 'Customer testimonial with avatar', category: 'content' },
  { id: 'cta-banner', name: 'CTA Banner', description: 'Call-to-action banner with button', category: 'sections' },
  { id: 'stats-section', name: 'Stats Section', description: 'Statistics grid with numbers', category: 'sections' },
  { id: 'footer', name: 'Footer', description: 'Website footer with links', category: 'sections' },
];

// Helper functions
function textLayer(text: string, type: string = 'span'): ComponentLayer {
  return {
    id: createId(),
    type,
    name: type.charAt(0).toUpperCase() + type.slice(1),
    props: {},
    children: text,
  };
}

function buttonLayer(text: string, variant: 'default' | 'outline' | 'destructive' = 'default'): ComponentLayer {
  return {
    id: createId(),
    type: 'Button',
    name: 'Button',
    props: { variant },
    children: text,
  };
}

function divLayer(className: string, children: ComponentLayer[]): ComponentLayer {
  return {
    id: createId(),
    type: 'div',
    name: 'Container',
    props: { className },
    children,
  };
}

export function buildHtmlComponentLayer(templateId: HtmlComponentTemplateId): ComponentLayer {
  switch (templateId) {
    // Basic HTML Elements
    case 'button':
      return {
        id: createId(),
        type: 'button',
        name: 'Button',
        props: { 
          className: 'px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors font-medium'
        },
        children: 'Click me',
      };

    case 'badge':
      return {
        id: createId(),
        type: 'span',
        name: 'Badge',
        props: { 
          className: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20'
        },
        children: 'Badge',
      };

    case 'img':
      return {
        id: createId(),
        type: 'img',
        name: 'Image',
        props: { 
          src: 'https://placehold.co/400x300/e2e8f0/64748b?text=Image',
          alt: 'Placeholder image',
          className: 'w-full h-auto rounded-lg border'
        },
        children: [],
      };

    case 'link':
      return {
        id: createId(),
        type: 'a',
        name: 'Link',
        props: { 
          href: '#',
          className: 'text-primary hover:underline font-medium'
        },
        children: 'Click here',
      };

    case 'heading':
      return {
        id: createId(),
        type: 'h2',
        name: 'Heading',
        props: { 
          className: 'text-3xl font-bold text-foreground'
        },
        children: 'Heading Text',
      };

    case 'paragraph':
      return {
        id: createId(),
        type: 'p',
        name: 'Paragraph',
        props: { 
          className: 'text-base text-muted-foreground leading-relaxed'
        },
        children: 'This is a paragraph of text. You can edit this content to say anything you want.',
      };

    case 'list':
      return divLayer('', [
        {
          id: createId(),
          type: 'ul',
          name: 'List',
          props: { className: 'list-disc list-inside space-y-2' },
          children: [
            {
              id: createId(),
              type: 'li',
              name: 'List Item',
              props: {},
              children: 'First item',
            },
            {
              id: createId(),
              type: 'li',
              name: 'List Item',
              props: {},
              children: 'Second item',
            },
            {
              id: createId(),
              type: 'li',
              name: 'List Item',
              props: {},
              children: 'Third item',
            },
          ],
        },
      ]);

    case 'card':
      return divLayer('p-6 border rounded-lg bg-card shadow-sm hover:shadow-md transition-shadow', [
        {
          id: createId(),
          type: 'h3',
          name: 'Card Title',
          props: { className: 'text-xl font-semibold mb-2' },
          children: 'Card Title',
        },
        {
          id: createId(),
          type: 'p',
          name: 'Card Content',
          props: { className: 'text-muted-foreground' },
          children: 'This is a simple card component. You can add any content inside it.',
        },
      ]);

    // Complex Templates
    case 'hero-section':
      return divLayer('py-20 px-4 text-center bg-gradient-to-r from-blue-500 to-purple-600', [
        {
          id: createId(),
          type: 'h1',
          name: 'Hero Title',
          props: { className: 'text-5xl font-bold text-white mb-4' },
          children: 'Build Amazing Products',
        },
        {
          id: createId(),
          type: 'p',
          name: 'Hero Description',
          props: { className: 'text-xl text-white/90 mb-8 max-w-2xl mx-auto' },
          children: 'Create stunning websites with our powerful UI builder. No code required.',
        },
        divLayer('flex gap-4 justify-center', [
          buttonLayer('Get Started', 'default'),
          buttonLayer('Learn More', 'outline'),
        ]),
      ]);

    case 'feature-card':
      return divLayer('p-6 border rounded-lg bg-card hover:shadow-lg transition-shadow', [
        divLayer('w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-4', [
          textLayer('✨', 'span'),
        ]),
        {
          id: createId(),
          type: 'h3',
          name: 'Feature Title',
          props: { className: 'text-xl font-semibold mb-2' },
          children: 'Amazing Feature',
        },
        {
          id: createId(),
          type: 'p',
          name: 'Feature Description',
          props: { className: 'text-muted-foreground' },
          children: 'This feature will help you achieve your goals faster and more efficiently.',
        },
      ]);

    case 'pricing-card':
      return divLayer('p-6 border rounded-lg bg-card', [
        {
          id: createId(),
          type: 'h3',
          name: 'Plan Name',
          props: { className: 'text-2xl font-bold mb-2' },
          children: 'Pro Plan',
        },
        divLayer('mb-4', [
          {
            id: createId(),
            type: 'span',
            name: 'Price',
            props: { className: 'text-4xl font-bold' },
            children: '$29',
          },
          {
            id: createId(),
            type: 'span',
            name: 'Period',
            props: { className: 'text-muted-foreground' },
            children: '/month',
          },
        ]),
        divLayer('space-y-2 mb-6', [
          divLayer('flex items-center gap-2', [
            textLayer('✓', 'span'),
            textLayer('Unlimited projects', 'span'),
          ]),
          divLayer('flex items-center gap-2', [
            textLayer('✓', 'span'),
            textLayer('Priority support', 'span'),
          ]),
          divLayer('flex items-center gap-2', [
            textLayer('✓', 'span'),
            textLayer('Advanced analytics', 'span'),
          ]),
        ]),
        buttonLayer('Subscribe Now', 'default'),
      ]);

    case 'contact-form':
      return divLayer('max-w-md mx-auto p-6 border rounded-lg bg-card', [
        {
          id: createId(),
          type: 'h2',
          name: 'Form Title',
          props: { className: 'text-2xl font-bold mb-6' },
          children: 'Contact Us',
        },
        divLayer('space-y-4', [
          divLayer('', [
            {
              id: createId(),
              type: 'label',
              name: 'Name Label',
              props: { className: 'block text-sm font-medium mb-1' },
              children: 'Name',
            },
            {
              id: createId(),
              type: 'input',
              name: 'Name Input',
              props: { type: 'text', placeholder: 'Your name', className: 'w-full px-3 py-2 border rounded-md' },
              children: [],
            },
          ]),
          divLayer('', [
            {
              id: createId(),
              type: 'label',
              name: 'Email Label',
              props: { className: 'block text-sm font-medium mb-1' },
              children: 'Email',
            },
            {
              id: createId(),
              type: 'input',
              name: 'Email Input',
              props: { type: 'email', placeholder: 'your@email.com', className: 'w-full px-3 py-2 border rounded-md' },
              children: [],
            },
          ]),
          divLayer('', [
            {
              id: createId(),
              type: 'label',
              name: 'Message Label',
              props: { className: 'block text-sm font-medium mb-1' },
              children: 'Message',
            },
            {
              id: createId(),
              type: 'textarea',
              name: 'Message Textarea',
              props: { placeholder: 'Your message...', className: 'w-full px-3 py-2 border rounded-md h-32' },
              children: [],
            },
          ]),
          buttonLayer('Send Message', 'default'),
        ]),
      ]);

    case 'testimonial':
      return divLayer('p-6 border rounded-lg bg-card', [
        divLayer('flex items-center gap-4 mb-4', [
          divLayer('w-12 h-12 bg-gray-300 rounded-full', []),
          divLayer('', [
            {
              id: createId(),
              type: 'p',
              name: 'Author Name',
              props: { className: 'font-semibold' },
              children: 'John Doe',
            },
            {
              id: createId(),
              type: 'p',
              name: 'Author Title',
              props: { className: 'text-sm text-muted-foreground' },
              children: 'CEO at Company',
            },
          ]),
        ]),
        {
          id: createId(),
          type: 'p',
          name: 'Testimonial Text',
          props: { className: 'text-muted-foreground italic' },
          children: '"This product has transformed the way we work. Highly recommended!"',
        },
      ]);

    case 'cta-banner':
      return divLayer('py-12 px-6 bg-primary text-primary-foreground rounded-lg text-center', [
        {
          id: createId(),
          type: 'h2',
          name: 'CTA Title',
          props: { className: 'text-3xl font-bold mb-4' },
          children: 'Ready to Get Started?',
        },
        {
          id: createId(),
          type: 'p',
          name: 'CTA Description',
          props: { className: 'text-lg mb-6 opacity-90' },
          children: 'Join thousands of users already building amazing products.',
        },
        buttonLayer('Start Free Trial', 'outline'),
      ]);

    case 'stats-section':
      return divLayer('grid grid-cols-1 md:grid-cols-3 gap-6', [
        divLayer('text-center p-6 border rounded-lg bg-card', [
          {
            id: createId(),
            type: 'p',
            name: 'Stat Number',
            props: { className: 'text-4xl font-bold text-primary mb-2' },
            children: '10K+',
          },
          {
            id: createId(),
            type: 'p',
            name: 'Stat Label',
            props: { className: 'text-muted-foreground' },
            children: 'Active Users',
          },
        ]),
        divLayer('text-center p-6 border rounded-lg bg-card', [
          {
            id: createId(),
            type: 'p',
            name: 'Stat Number',
            props: { className: 'text-4xl font-bold text-primary mb-2' },
            children: '500+',
          },
          {
            id: createId(),
            type: 'p',
            name: 'Stat Label',
            props: { className: 'text-muted-foreground' },
            children: 'Projects Created',
          },
        ]),
        divLayer('text-center p-6 border rounded-lg bg-card', [
          {
            id: createId(),
            type: 'p',
            name: 'Stat Number',
            props: { className: 'text-4xl font-bold text-primary mb-2' },
            children: '99%',
          },
          {
            id: createId(),
            type: 'p',
            name: 'Stat Label',
            props: { className: 'text-muted-foreground' },
            children: 'Customer Satisfaction',
          },
        ]),
      ]);

    case 'footer':
      return divLayer('bg-gray-900 text-white py-12 px-6', [
        divLayer('max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8', [
          divLayer('', [
            {
              id: createId(),
              type: 'h3',
              name: 'Footer Brand',
              props: { className: 'text-xl font-bold mb-4' },
              children: 'Your Brand',
            },
            {
              id: createId(),
              type: 'p',
              name: 'Footer Description',
              props: { className: 'text-gray-400' },
              children: 'Building amazing products since 2024.',
            },
          ]),
          divLayer('', [
            {
              id: createId(),
              type: 'h4',
              name: 'Footer Links Title',
              props: { className: 'font-semibold mb-4' },
              children: 'Quick Links',
            },
            divLayer('space-y-2', [
              { id: createId(), type: 'a', name: 'Link', props: { href: '#', className: 'block text-gray-400 hover:text-white' }, children: 'About' },
              { id: createId(), type: 'a', name: 'Link', props: { href: '#', className: 'block text-gray-400 hover:text-white' }, children: 'Features' },
              { id: createId(), type: 'a', name: 'Link', props: { href: '#', className: 'block text-gray-400 hover:text-white' }, children: 'Pricing' },
            ]),
          ]),
          divLayer('', [
            {
              id: createId(),
              type: 'h4',
              name: 'Footer Contact Title',
              props: { className: 'font-semibold mb-4' },
              children: 'Contact',
            },
            {
              id: createId(),
              type: 'p',
              name: 'Footer Email',
              props: { className: 'text-gray-400' },
              children: 'hello@example.com',
            },
          ]),
        ]),
        divLayer('max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-800 text-center text-gray-400', [
          textLayer('© 2024 Your Brand. All rights reserved.', 'p'),
        ]),
      ]);

    default:
      return divLayer('p-4 border rounded', [textLayer('Component template', 'p')]);
  }
}
