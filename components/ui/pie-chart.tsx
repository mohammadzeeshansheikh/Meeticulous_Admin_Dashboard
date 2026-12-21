import * as React from 'react';
import {
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { cn } from '../../lib/utils';
import {
  BROWSER_SHARE,
  CHART_COLORS,
  ChartFrame,
  ChartGlowFilter,
  ChartLegend,
  ChartLoadingBars,
  ChartPlotSurface,
  ChartTooltipContent,
  HOVER_TRANSITION,
  markOpacity,
  useChartId,
  useChartMotion,
} from './pie-chart-utils/chart-kit';

export interface PieDatum {
  name: string;
  value: number;
  color?: string;
  meta?: string;
}

export interface SpectrumPieChartProps {
  className?: string;
  data?: PieDatum[];
  innerRadius?: number | string;
  outerRadius?: number | string;
  paddingAngle?: number;
  cornerRadius?: number;
  showLabels?: boolean;
  glowing?: boolean;
  isLoading?: boolean;
  showLegend?: boolean;
  height?: number;
  activeName?: string | null;
  onActiveChange?: (name: string | null) => void;
  onSliceClick?: (item: PieDatum, index: number) => void;
  valueFormatter?: (value: number | string, name?: string) => string;
  centerContent?: React.ReactNode;
}

export function PieChart({
  className,
  data = BROWSER_SHARE,
  innerRadius = 0,
  outerRadius = '82%',
  paddingAngle = 2,
  cornerRadius = 6,
  showLabels = false,
  glowing = false,
  isLoading = false,
  showLegend = true,
  height = 260,
  activeName: controlledActiveName,
  onActiveChange,
  onSliceClick,
  valueFormatter,
  centerContent,
}: SpectrumPieChartProps) {
  const id = useChartId('pie');
  const { isAnimationActive, animationDuration } = useChartMotion();
  const [internalActiveName, setInternalActiveName] = React.useState<string | null>(null);
  const activeName =
    controlledActiveName !== undefined ? controlledActiveName : internalActiveName;

  const updateActive = (name: string | null) => {
    if (controlledActiveName === undefined) {
      setInternalActiveName(name);
    }
    onActiveChange?.(name);
  };

  const glowId = `${id}-glow`;
  const rows = data.map((item, index) => ({
    ...item,
    fill: item.color ?? CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <ChartFrame className={cn('flex flex-col', className)}>
      {showLegend ? (
        <ChartLegend
          items={rows.map((item) => ({ label: item.name, color: item.fill }))}
          activeName={activeName}
          onSelect={(label) => updateActive(activeName === label ? null : label)}
        />
      ) : null}
      {isLoading ? (
        <ChartLoadingBars count={6} />
      ) : (
        <ChartPlotSurface height={height}>
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <defs>{glowing ? <ChartGlowFilter id={glowId} /> : null}</defs>
              <Tooltip
                content={<ChartTooltipContent valueFormatter={valueFormatter} />}
                wrapperStyle={{ zIndex: 30, outline: 'none' }}
              />
              <Pie
                data={rows}
                dataKey="value"
                nameKey="name"
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                paddingAngle={paddingAngle}
                cornerRadius={cornerRadius}
                isAnimationActive={isAnimationActive}
                animationBegin={0}
                animationDuration={animationDuration}
                animationEasing="ease-out"
                label={
                  showLabels
                    ? ({ name, percent }) => `${name} ${Math.round((percent ?? 0) * 100)}%`
                    : false
                }
                labelLine={showLabels}
                filter={glowing ? `url(#${glowId})` : undefined}
                onMouseLeave={() => updateActive(null)}
              >
                {rows.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={item.fill}
                    stroke="var(--spectrum-chart-surface)"
                    strokeWidth={2}
                    style={{
                      opacity: markOpacity(activeName, item.name),
                      transition: HOVER_TRANSITION,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => updateActive(item.name)}
                    onClick={() => onSliceClick?.(item, index)}
                  />
                ))}
              </Pie>
            </RechartsPieChart>
          </ResponsiveContainer>

          {centerContent ? (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              {centerContent}
            </div>
          ) : null}
        </ChartPlotSurface>
      )}
    </ChartFrame>
  );
}

export function DefaultPieChart(props: SpectrumPieChartProps) {
  return <PieChart {...props} />;
}

export function DonutPieChart(props: SpectrumPieChartProps) {
  return <PieChart innerRadius={62} {...props} />;
}

export function PaddedPieChart(props: SpectrumPieChartProps) {
  return <PieChart innerRadius={58} paddingAngle={6} cornerRadius={10} {...props} />;
}

export function LabeledPieChart(props: SpectrumPieChartProps) {
  return <PieChart innerRadius={54} showLabels {...props} />;
}

export function GlowingPieChart(props: SpectrumPieChartProps) {
  return <PieChart innerRadius={62} glowing {...props} />;
}

export default PieChart;
