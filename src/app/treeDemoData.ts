import {
  AppWindow,
  Archive,
  Bell,
  Boxes,
  Cloud,
  CreditCard,
  Database,
  FileText,
  Folder,
  FolderOpen,
  Globe,
  KeyRound,
  Layers,
  Palette,
  Server,
  ShieldCheck
} from 'lucide-react';
import type { NexusTreeNode } from '../nexus/types';

export interface DemoTreeNode extends NexusTreeNode {
  removable?: boolean;
  children?: DemoTreeNode[];
}

export const WORKSPACE_TREE: readonly DemoTreeNode[] = [
  {
    id: 'workspace',
    label: 'Nexus Workspace',
    icon: FolderOpen,
    badge: 18,
    badgeTone: 'accent',
    children: [
      {
        id: 'applications',
        label: 'Applications',
        icon: Folder,
        badge: 3,
        children: [
          {
            id: 'web-console',
            label: 'Web Console',
            icon: AppWindow,
            badge: 12,
            badgeTone: 'accent',
            removable: true
          },
          {
            id: 'api-gateway',
            label: 'API Gateway',
            icon: Server,
            badge: 8,
            removable: true
          },
          {
            id: 'design-system',
            label: 'Design System',
            icon: Palette,
            badge: 'beta',
            badgeTone: 'warning',
            removable: true
          }
        ]
      },
      {
        id: 'services',
        label: 'Services',
        icon: Boxes,
        badge: 5,
        children: [
          {
            id: 'auth-service',
            label: 'Auth Service',
            icon: ShieldCheck,
            badge: 4,
            badgeTone: 'success',
            children: [
              {
                id: 'oauth-clients',
                label: 'OAuth Clients',
                icon: KeyRound,
                badge: 7,
                removable: true
              },
              {
                id: 'session-store',
                label: 'Session Store',
                icon: Database,
                badge: 2,
                badgeTone: 'accent'
              }
            ]
          },
          {
            id: 'billing',
            label: 'Billing',
            icon: CreditCard,
            badge: 6,
            removable: true
          },
          {
            id: 'notifications',
            label: 'Notifications',
            icon: Bell,
            badge: 'queue',
            badgeTone: 'warning'
          }
        ]
      },
      {
        id: 'infrastructure',
        label: 'Infrastructure',
        icon: Cloud,
        badge: 4,
        children: [
          {
            id: 'clusters',
            label: 'Clusters',
            icon: Server,
            badge: 2,
            badgeTone: 'success',
            removable: true
          },
          {
            id: 'policies',
            label: 'Policies',
            icon: FileText,
            badge: 9
          },
          {
            id: 'legacy-vpc',
            label: 'Legacy VPC',
            icon: Globe,
            badge: 'locked',
            disabled: true
          }
        ]
      }
    ]
  },
  {
    id: 'archive',
    label: 'Archived',
    icon: Archive,
    badge: 7,
    children: [
      {
        id: 'old-dashboards',
        label: 'Old Dashboards',
        icon: Layers,
        badge: 3,
        removable: true
      },
      {
        id: 'retired-jobs',
        label: 'Retired Jobs',
        icon: FileText,
        badge: 4
      }
    ]
  }
];

export const WORKSPACE_TREE_DEFAULT_SELECTED = 'web-console';
export const WORKSPACE_TREE_DEFAULT_EXPANDED: readonly string[] = [
  'workspace',
  'applications',
  'services',
  'auth-service'
];

export function collectTreeOptions(
  nodes: readonly DemoTreeNode[]
): { label: string; value: string }[] {
  const options: { label: string; value: string }[] = [];
  for (const node of nodes) {
    options.push({ label: node.label, value: node.id });
    if (node.children) {
      options.push(...collectTreeOptions(node.children));
    }
  }
  return options;
}

export function collectTreeBranchIds(nodes: readonly DemoTreeNode[]): string[] {
  const ids: string[] = [];
  for (const node of nodes) {
    if (node.children?.length) {
      ids.push(node.id);
      ids.push(...collectTreeBranchIds(node.children));
    }
  }
  return ids;
}

export function countTreeNodes(nodes: readonly DemoTreeNode[]): number {
  return nodes.reduce(
    (total, node) =>
      total + 1 + (node.children ? countTreeNodes(node.children) : 0),
    0
  );
}

export function getTreeDepth(nodes: readonly DemoTreeNode[]): number {
  return nodes.reduce(
    (max, node) =>
      Math.max(max, 1 + (node.children ? getTreeDepth(node.children) : 0)),
    0
  );
}

export const WORKSPACE_TREE_BRANCH_IDS = collectTreeBranchIds(WORKSPACE_TREE);
export const WORKSPACE_TREE_NODE_COUNT = countTreeNodes(WORKSPACE_TREE);
export const WORKSPACE_TREE_DEPTH = getTreeDepth(WORKSPACE_TREE);
