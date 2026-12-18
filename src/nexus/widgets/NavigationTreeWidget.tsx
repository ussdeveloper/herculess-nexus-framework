import { Clock, Database, FileText, Folder, Shield } from 'lucide-react';
import { NexusTreeView } from './NexusTreeView';
import type { NavigationTreeWidgetProps, NexusTreeNode } from '../types';

/** Collapsible Ext.tree.Panel-style navigation tree. */
export function NavigationTreeWidget({
  selectedNode,
  onSelectNode
}: NavigationTreeWidgetProps) {
  const tree: NexusTreeNode[] = [
    {
      id: 'cluster',
      label: 'Cluster Topology',
      icon: Folder,
      badge: 12,
      badgeTone: 'accent',
      children: [
        { id: 'master-01', label: 'Master Node 01', icon: FileText },
        { id: 'replica-02', label: 'Replica Node 02', icon: FileText }
      ]
    },
    {
      id: 'telemetry',
      label: 'Data Telemetry',
      icon: Database,
      badge: 4,
      children: [
        { id: 'live-stream', label: 'Live Metric Stream', icon: FileText },
        { id: 'archive-logs', label: 'Archive Logs', icon: FileText }
      ]
    },
    {
      id: 'policies',
      label: 'System Policies',
      icon: Shield,
      children: [
        { id: 'access-control', label: 'Access Control', icon: FileText },
        { id: 'auth-tokens', label: 'Auth Tokens', icon: FileText }
      ]
    },
    {
      id: 'tasks',
      label: 'Tasks & Jobs',
      icon: Clock
    }
  ];

  return (
    <NexusTreeView
      nodes={tree}
      selectedId={selectedNode ?? null}
      defaultExpandedIds={['cluster', 'telemetry', 'policies']}
      onSelect={(node) => onSelectNode?.(node.id)}
      ariaLabel="Navigation tree"
    />
  );
}
