import type { LucideIcon } from 'lucide-react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Columns,
  Database,
  PlusCircle,
  Sliders,
  Type,
  UploadCloud
} from 'lucide-react';
import {
  collectTreeOptions,
  WORKSPACE_TREE,
  WORKSPACE_TREE_DEFAULT_SELECTED
} from './treeDemoData';

export type ShowcaseCategoryId =
  | 'inputs'
  | 'selection'
  | 'datetime'
  | 'upload'
  | 'actions'
  | 'display'
  | 'feedback'
  | 'navigation'
  | 'layout';

export type ControlKind =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'search'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'switch'
  | 'slider'
  | 'date'
  | 'time'
  | 'file'
  | 'button'
  | 'button-group'
  | 'badge'
  | 'avatar-group'
  | 'progress'
  | 'stats'
  | 'alert'
  | 'skeleton'
  | 'toast'
  | 'tree'
  | 'tabs'
  | 'breadcrumb'
  | 'stepper'
  | 'pagination'
  | 'accordion'
  | 'divider'
  | 'card';

export type ControlTone = 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export type FormValue = string | number | boolean;
export type FormState = Record<string, FormValue>;

export interface DemoOption {
  label: string;
  value: string;
}

export type FieldValidationLevel = 'success' | 'warning' | 'error' | 'info';

export interface FieldValidation {
  level: FieldValidationLevel;
  message: string;
}

export interface ShowcaseControl {
  id: string;
  kind: ControlKind;
  label: string;
  description: string;
  placeholder?: string;
  options?: readonly DemoOption[];
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  required?: boolean;
  /** Helper text rendered in the reserved field message area while valid. */
  hint?: string;
  minLength?: number;
  maxLength?: number;
  tone?: ControlTone;
  /** `2` makes the card span both columns of the showcase grid. */
  span?: 1 | 2;
  defaultValue: FormValue;
}

export interface ShowcaseCategory {
  id: ShowcaseCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  controls: readonly ShowcaseControl[];
}

const options = (labels: readonly string[]): DemoOption[] =>
  labels.map((label) => ({
    label,
    value: label.toLowerCase().replace(/\s+/g, '-')
  }));

export const SHOWCASE_CATEGORIES: readonly ShowcaseCategory[] = [
  {
    id: 'inputs',
    label: 'Text inputs',
    shortLabel: 'Inputs',
    description:
      'Single-line and multi-line text entry with labels, hints and validation states.',
    icon: Type,
    controls: [
      {
        id: 'project-name',
        kind: 'text',
        label: 'Project name',
        description: 'Primary identifier shown in the workspace header.',
        placeholder: 'e.g. Atlas design system',
        required: true,
        hint: 'Shown in the workspace header · 3–40 characters.',
        minLength: 3,
        maxLength: 40,
        defaultValue: 'Nexus Architect'
      },
      {
        id: 'owner-email',
        kind: 'email',
        label: 'Owner email',
        description: 'Receives handoff and review notifications.',
        placeholder: 'team@hexus.dev',
        hint: 'Receives handoff and review notifications.',
        defaultValue: 'team@hexus.dev'
      },
      {
        id: 'api-token',
        kind: 'password',
        label: 'API token',
        description: 'Masked secret for the demo workspace.',
        placeholder: 'Enter a token',
        hint: 'Masked secret · minimum 8 characters, stored locally.',
        minLength: 8,
        defaultValue: 'hexus-demo-token'
      },
      {
        id: 'max-nodes',
        kind: 'number',
        label: 'Maximum nodes',
        description: 'Upper bound for generated layout nodes.',
        min: 1,
        max: 64,
        step: 1,
        hint: 'Upper bound for layout nodes · 1–64.',
        defaultValue: 12
      },
      {
        id: 'quick-search',
        kind: 'search',
        label: 'Quick search',
        description: 'Filters the component catalog in the West panel.',
        placeholder: 'Search components…',
        hint: 'Filters the component catalog in the West panel.',
        defaultValue: ''
      },
      {
        id: 'notes',
        kind: 'textarea',
        label: 'Workspace notes',
        description: 'Free-form context for reviewers and handoff.',
        rows: 2,
        hint: 'Free-form context for reviewers · up to 140 characters.',
        maxLength: 140,
        defaultValue:
          'North, West, Center, East and South regions with live form controls.'
      }
    ]
  },
  {
    id: 'selection',
    label: 'Selection',
    shortLabel: 'Selection',
    description:
      'Choices, toggles and continuous values with immediate inspector feedback.',
    icon: Sliders,
    controls: [
      {
        id: 'environment',
        kind: 'select',
        label: 'Environment',
        description: 'Target deployment stage for this workspace.',
        hint: 'Applies to previews and deployments in this demo.',
        options: options(['Development', 'Staging', 'Production']),
        defaultValue: 'staging'
      },
      {
        id: 'notifications',
        kind: 'checkbox',
        label: 'Notifications',
        description: 'Receive activity summaries after each review.',
        hint: 'Activity digests are sent after every review.',
        defaultValue: true
      },
      {
        id: 'theme-preference',
        kind: 'radio',
        label: 'Theme preference',
        description: 'Preferred colour scheme for the demo.',
        hint: 'Switches the demo preview immediately.',
        options: options(['Dark', 'Light', 'System']),
        defaultValue: 'dark'
      },
      {
        id: 'live-sync',
        kind: 'switch',
        label: 'Live sync',
        description: 'Mirror form changes into the inspector instantly.',
        hint: 'Changes appear in the inspector as you type.',
        defaultValue: true
      },
      {
        id: 'density',
        kind: 'slider',
        label: 'Density',
        description: 'Comfort level for spacing tokens.',
        min: 0,
        max: 100,
        step: 5,
        hint: 'Comfort level for spacing tokens · 0–100%.',
        defaultValue: 60
      }
    ]
  },
  {
    id: 'datetime',
    label: 'Date & time',
    shortLabel: 'Date & time',
    description:
      'Themed calendar picker and 24-hour time entry with an explicit timezone context.',
    icon: Clock,
    controls: [
      {
        id: 'release-date',
        kind: 'date',
        label: 'Release date',
        description: 'Planned handoff date for the next milestone.',
        hint: 'Required for scheduling the next release window.',
        required: true,
        defaultValue: '2026-12-14'
      },
      {
        id: 'release-time',
        kind: 'time',
        label: 'Release time',
        description: 'Local cut-off time for the release window.',
        hint: '24-hour local time used for the cut-off.',
        required: true,
        defaultValue: '09:30'
      },
      {
        id: 'timezone',
        kind: 'select',
        label: 'Timezone',
        description: 'Reference timezone used by the schedule.',
        hint: 'Applied to release dates and preview windows.',
        options: options(['UTC', 'CET', 'EET', 'PST']),
        defaultValue: 'cet'
      }
    ]
  },
  {
    id: 'upload',
    label: 'File upload',
    shortLabel: 'Upload',
    description: 'Token bundles and asset imports with format hints.',
    icon: UploadCloud,
    controls: [
      {
        id: 'token-bundle',
        kind: 'file',
        label: 'Token bundle',
        description: 'Drop a JSON theme bundle here or browse files.',
        hint: 'Drop a JSON, YAML or TOML bundle (max 2 MB).',
        defaultValue: ''
      },
      {
        id: 'bundle-format',
        kind: 'select',
        label: 'Bundle format',
        description: 'Serialization used by the design pipeline.',
        hint: 'Used when exporting or validating the bundle.',
        options: options(['JSON', 'YAML', 'TOML']),
        defaultValue: 'json'
      },
      {
        id: 'validate-upload',
        kind: 'switch',
        label: 'Validate on upload',
        description: 'Reject files that fail schema checks.',
        hint: 'Schema checks run before the file is accepted.',
        defaultValue: true
      }
    ]
  },
  {
    id: 'actions',
    label: 'Actions',
    shortLabel: 'Actions',
    description:
      'Primary, destructive and grouped actions with feedback in the event console.',
    icon: PlusCircle,
    controls: [
      {
        id: 'save-draft',
        kind: 'button',
        label: 'Save draft',
        description: 'Persist the current form state.',
        tone: 'primary',
        defaultValue: ''
      },
      {
        id: 'reset-action',
        kind: 'button',
        label: 'Reset demo',
        description: 'Restore every control to its default value.',
        tone: 'danger',
        defaultValue: ''
      },
      {
        id: 'copy-config',
        kind: 'button',
        label: 'Copy configuration',
        description: 'Copy the current form state as JSON.',
        tone: 'neutral',
        defaultValue: ''
      },
      {
        id: 'view-mode',
        kind: 'button-group',
        label: 'View mode',
        description: 'Switch the center workspace presentation.',
        options: options(['Preview', 'Code', 'JSON']),
        defaultValue: 'preview'
      }
    ]
  },
  {
    id: 'display',
    label: 'Data display',
    shortLabel: 'Display',
    description: 'Badges, identity clusters, progress and KPI summaries.',
    icon: Database,
    controls: [
      {
        id: 'status-badge',
        kind: 'badge',
        label: 'Status badge',
        description: 'Semantic state chips with a selected value.',
        options: options(['Stable', 'Beta', 'Deprecated', 'New']),
        defaultValue: 'stable'
      },
      {
        id: 'team',
        kind: 'avatar-group',
        label: 'Team',
        description: 'Stacked reviewers assigned to this workspace.',
        defaultValue: '4'
      },
      {
        id: 'quota',
        kind: 'progress',
        label: 'Storage quota',
        description: 'Example capacity meter for the workspace.',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 68
      },
      {
        id: 'metrics',
        kind: 'stats',
        label: 'KPI summary',
        description: 'Compact metrics with labels and deltas.',
        defaultValue: '3'
      }
    ]
  },
  {
    id: 'feedback',
    label: 'Feedback',
    shortLabel: 'Feedback',
    description: 'Inline alerts, toast triggers and loading placeholders.',
    icon: CheckCircle2,
    controls: [
      {
        id: 'info-alert',
        kind: 'alert',
        label: 'Information',
        description: 'Neutral guidance for the user.',
        tone: 'info',
        defaultValue: ''
      },
      {
        id: 'success-alert',
        kind: 'alert',
        label: 'Success',
        description: 'Confirmation of a completed action.',
        tone: 'success',
        defaultValue: ''
      },
      {
        id: 'warning-alert',
        kind: 'alert',
        label: 'Warning',
        description: 'Something needs attention before publishing.',
        tone: 'warning',
        defaultValue: ''
      },
      {
        id: 'toast-trigger',
        kind: 'toast',
        label: 'Toast trigger',
        description: 'Dispatch a non-blocking notification.',
        tone: 'primary',
        defaultValue: ''
      },
      {
        id: 'skeleton',
        kind: 'skeleton',
        label: 'Loading skeleton',
        description: 'Placeholder shown while a panel is loading.',
        span: 2,
        defaultValue: ''
      }
    ]
  },
  {
    id: 'navigation',
    label: 'Navigation',
    shortLabel: 'Navigation',
    description:
      'Hierarchy trees, tabs, breadcrumbs, steppers and pagination for multi-step flows.',
    icon: ChevronRight,
    controls: [
      {
        id: 'workspace-tree',
        kind: 'tree',
        label: 'Workspace tree',
        description:
          'Hierarchical workspace navigator with dotted guides, chevrons and right-aligned badges and actions.',
        hint: 'Arrow keys navigate · Enter selects · chevrons expand or collapse.',
        options: collectTreeOptions(WORKSPACE_TREE),
        span: 2,
        defaultValue: WORKSPACE_TREE_DEFAULT_SELECTED
      },
      {
        id: 'workspace-tab',
        kind: 'tabs',
        label: 'Workspace tabs',
        description: 'Switch between related views in the center panel.',
        options: options(['Overview', 'Layout', 'Forms', 'Tokens']),
        defaultValue: 'overview'
      },
      {
        id: 'location',
        kind: 'breadcrumb',
        label: 'Breadcrumb',
        description: 'Current position in the demo hierarchy.',
        defaultValue: ''
      },
      {
        id: 'setup-step',
        kind: 'stepper',
        label: 'Setup step',
        description: 'Four-step onboarding flow with a current step.',
        options: options(['Select', 'Configure', 'Preview', 'Publish']),
        defaultValue: 'configure'
      },
      {
        id: 'results-page',
        kind: 'pagination',
        label: 'Results page',
        description: 'Page selector for the component catalog.',
        defaultValue: '2'
      }
    ]
  },
  {
    id: 'layout',
    label: 'Layout',
    shortLabel: 'Layout',
    description: 'Accordions, dividers and compact cards for structured content.',
    icon: Columns,
    controls: [
      {
        id: 'faq',
        kind: 'accordion',
        label: 'Accordion',
        description: 'Progressive disclosure of supporting detail.',
        options: options([
          'What is Hexus?',
          'Border layout',
          'Theming'
        ]),
        defaultValue: '0'
      },
      {
        id: 'section-divider',
        kind: 'divider',
        label: 'Section divider',
        description: 'Separates groups of content without adding noise.',
        defaultValue: ''
      },
      {
        id: 'summary-card',
        kind: 'card',
        label: 'Summary card',
        description: 'Compact contextual card with a call to action.',
        defaultValue: 'Nexus Architect'
      }
    ]
  }
];

export const DEFAULT_CATEGORY_ID: ShowcaseCategoryId = 'inputs';

export function findCategory(categoryId: ShowcaseCategoryId): ShowcaseCategory {
  return (
    SHOWCASE_CATEGORIES.find((category) => category.id === categoryId) ??
    SHOWCASE_CATEGORIES[0]
  );
}

export function findControl(
  categoryId: ShowcaseCategoryId,
  controlId: string | null
): ShowcaseControl | null {
  if (!controlId) return null;
  return (
    findCategory(categoryId).controls.find((control) => control.id === controlId) ??
    null
  );
}

const FIELD_KINDS: readonly ControlKind[] = [
  'text',
  'email',
  'password',
  'number',
  'search',
  'textarea',
  'select',
  'checkbox',
  'radio',
  'switch',
  'slider',
  'date',
  'time',
  'file',
  'tree'
];

const STATIC_VALIDATION_KINDS: readonly ControlKind[] = [
  'alert',
  'skeleton',
  'divider',
  'breadcrumb'
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BUNDLE_FILE_PATTERN = /\.(json|ya?ml|toml)$/i;

export function isFieldControl(control: ShowcaseControl): boolean {
  return FIELD_KINDS.includes(control.kind);
}

export function validateControl(
  control: ShowcaseControl,
  value: FormValue | undefined
): FieldValidation {
  if (STATIC_VALIDATION_KINDS.includes(control.kind)) {
    return { level: 'info', message: 'Static presentation control.' };
  }

  const text =
    value === undefined ? '' : typeof value === 'string' ? value.trim() : String(value);

  if (control.required) {
    if (control.kind === 'checkbox' || control.kind === 'switch') {
      if (value !== true) {
        return { level: 'error', message: `${control.label} must be enabled.` };
      }
    } else if (text === '') {
      return { level: 'error', message: `${control.label} is required.` };
    }
  }

  if (control.kind === 'email' && text !== '' && !EMAIL_PATTERN.test(text)) {
    return {
      level: 'error',
      message: 'Enter a valid email address, e.g. name@hexus.dev.'
    };
  }

  if (
    control.minLength !== undefined &&
    text.length > 0 &&
    text.length < control.minLength
  ) {
    return {
      level: 'error',
      message: `${control.label} needs at least ${control.minLength} characters (${text.length} so far).`
    };
  }

  if (control.maxLength !== undefined && text.length > control.maxLength) {
    return {
      level: 'error',
      message: `${control.label} can be at most ${control.maxLength} characters (${text.length} now).`
    };
  }

  if (control.kind === 'number' || control.kind === 'slider') {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (value === '' || value === undefined || !Number.isFinite(numeric)) {
      return {
        level: 'error',
        message:
          control.min !== undefined && control.max !== undefined
            ? `Enter a number between ${control.min} and ${control.max}.`
            : 'Enter a valid number.'
      };
    }
    if (control.min !== undefined && numeric < control.min) {
      return { level: 'error', message: `Value must be at least ${control.min}.` };
    }
    if (control.max !== undefined && numeric > control.max) {
      return { level: 'error', message: `Value must be at most ${control.max}.` };
    }
  }

  if (control.kind === 'file') {
    if (text === '') {
      return { level: 'info', message: 'No file selected yet.' };
    }
    if (!BUNDLE_FILE_PATTERN.test(text)) {
      return {
        level: 'error',
        message: 'Unsupported format. Choose a JSON, YAML or TOML file.'
      };
    }
  }

  return { level: 'success', message: 'Value passes local checks.' };
}

export function countValidationErrors(
  controls: readonly ShowcaseControl[],
  formState: FormState
): number {
  return controls.reduce(
    (total, control) =>
      total +
      (validateControl(control, formState[control.id]).level === 'error' ? 1 : 0),
    0
  );
}

export function createInitialFormState(): FormState {
  const state: FormState = {};
  for (const category of SHOWCASE_CATEGORIES) {
    for (const control of category.controls) {
      state[control.id] = control.defaultValue;
    }
  }
  return state;
}

function formatIsoDateDisplay(text: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return text;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

export function formatFieldValue(
  control: ShowcaseControl,
  value: FormValue | undefined
): string {
  if (value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'enabled' : 'disabled';
  const text = String(value).trim();
  if (text === '') return '—';
  const option = control.options?.find((entry) => entry.value === text);
  if (option) return option.label;
  if (control.kind === 'date') return formatIsoDateDisplay(text);
  return text;
}

export function componentNameForKind(kind: ControlKind): string {
  const names: Record<ControlKind, string> = {
    text: 'NexusTextField',
    email: 'NexusEmailField',
    password: 'NexusPasswordField',
    number: 'NexusNumberField',
    search: 'NexusSearchField',
    textarea: 'NexusTextarea',
    select: 'NexusSelect',
    checkbox: 'NexusCheckbox',
    radio: 'NexusRadioGroup',
    switch: 'NexusSwitch',
    slider: 'NexusSlider',
    date: 'NexusDateField',
    time: 'NexusTimeField',
    file: 'NexusFileField',
    button: 'NexusButton',
    'button-group': 'NexusButtonGroup',
    badge: 'NexusBadgeGroup',
    'avatar-group': 'NexusAvatarGroup',
    progress: 'NexusProgress',
    stats: 'NexusStatGrid',
    alert: 'NexusAlert',
    skeleton: 'NexusSkeleton',
    toast: 'NexusToastTrigger',
    tree: 'NexusTreeView',
    tabs: 'NexusTabs',
    breadcrumb: 'NexusBreadcrumb',
    stepper: 'NexusStepper',
    pagination: 'NexusPagination',
    accordion: 'NexusAccordion',
    divider: 'NexusDivider',
    card: 'NexusCard'
  };
  return names[kind];
}

export function buildUsageSnippet(
  control: ShowcaseControl,
  value: FormValue | undefined
): string {
  const component = componentNameForKind(control.kind);
  const literal =
    typeof value === 'string' ? `"${value}"` : String(value ?? 'undefined');

  if (control.kind === 'tree') {
    return `<NexusTreeView
  nodes={WORKSPACE_TREE}
  selectedId={${literal}}
  onSelect={(node) => setField('${control.id}', node.id)}
  showGuides
  renderTrailing={(node) => <TrailingActions node={node} />}
/>`;
  }

  const supportsValue = ![
    'button',
    'toast',
    'alert',
    'skeleton',
    'divider',
    'breadcrumb',
    'stats',
    'avatar-group',
    'progress',
    'badge',
    'card'
  ].includes(control.kind);

  return `<${component}
  label="${control.label}"${supportsValue ? `\n  value={${literal}}\n  onChange={(next) => setField('${control.id}', next)}` : ''}
/>`;
}
