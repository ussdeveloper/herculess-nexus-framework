import type { WidgetRendererProps } from '../types';
import { DataGridWidget } from '../widgets/DataGridWidget';
import { NavigationTreeWidget } from '../widgets/NavigationTreeWidget';
import { SystemOverrideWidget } from '../widgets/SystemOverrideWidget';
import { TelemetryAnalyticsWidget } from '../widgets/TelemetryAnalyticsWidget';
import { UIControlsWidget } from '../widgets/UIControlsWidget';

export function WidgetRenderer({ widgetType, sharedProps }: WidgetRendererProps) {
  switch (widgetType) {
    case 'grid':
      return <DataGridWidget {...sharedProps} />;
    case 'analytics':
      return <TelemetryAnalyticsWidget />;
    case 'controls':
      return <UIControlsWidget onToast={sharedProps.onToast} />;
    case 'tree':
      return (
        <NavigationTreeWidget
          selectedNode={sharedProps.selectedNav}
          onSelectNode={sharedProps.setSelectedNav}
        />
      );
    case 'override':
      return (
        <SystemOverrideWidget
          onApply={(cfg) => sharedProps.onToast?.(`Applied override for ${cfg.nodeName}`)}
          onCancel={() => sharedProps.onToast?.('Override cancelled')}
        />
      );
    default:
      return <TelemetryAnalyticsWidget />;
  }
}
