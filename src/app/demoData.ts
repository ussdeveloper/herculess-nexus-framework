import type { ServiceNode } from '../nexus/types';

/** Seed store for the Ext.grid.Panel demo widget. */
export const INITIAL_GRID_ROWS: ServiceNode[] = [
  { id: 1001, node: 'Master Node 01', status: 'Active', throughput: '482.4 MB/s', load: 38, priority: 'High' },
  { id: 1002, node: 'Master Node 02', status: 'Warning', throughput: '312.1 MB/s', load: 64, priority: 'Normal' },
  { id: 1003, node: 'Cluster Node 01', status: 'Error', throughput: '482.4 MB/s', load: 12, priority: 'Low' },
  { id: 1004, node: 'Cluster Node 02', status: 'Idle', throughput: '482.4 MB/s', load: 38, priority: 'Normal' },
  { id: 1005, node: 'Replica Node 01', status: 'Active', throughput: '510.8 MB/s', load: 42, priority: 'High' },
  { id: 1006, node: 'Replica Node 02', status: 'Active', throughput: '398.0 MB/s', load: 29, priority: 'Normal' },
  { id: 1007, node: 'Edge Gateway 01', status: 'Warning', throughput: '274.6 MB/s', load: 71, priority: 'Low' },
  { id: 1008, node: 'Edge Gateway 02', status: 'Active', throughput: '445.2 MB/s', load: 33, priority: 'Normal' },
  { id: 1009, node: 'Storage Pool A', status: 'Active', throughput: '612.9 MB/s', load: 54, priority: 'High' },
  { id: 1010, node: 'Storage Pool B', status: 'Idle', throughput: '190.4 MB/s', load: 18, priority: 'Low' }
];
