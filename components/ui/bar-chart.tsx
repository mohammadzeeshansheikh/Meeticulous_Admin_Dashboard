import * as React from 'react';
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../../lib/utils';
import {
  CHART_COLORS,
  ChartFrame,
  ChartLegend,
  ChartLoadingBars,
  ChartPlotSurface,
  ChartTooltipContent,
  HOVER_TRANSITION,
  markOpacity,
  useChartMotion,
} from './pie-chart-utils/chart-kit';

export interface BarSeriesConfig {
  dataKey: string;
  name: string;
  color: string;
}

export type BarDatum = {
  name: string;
  color?: string;
} & Record<string, string | number | undefined>;

export interface SpectrumBarChartProps {
  className?: string;
  data: BarDatum[];
  series?: BarSeriesConfig[];
  layout?: 'horizontal' | 'vertical';
  height?: number;
  barSize?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  isLoading?: boolean;
  yAxisWidth?: number;
  activeName?: string | null;
  onActiveChange?: (name: string | null) => void;
  onBarClick?: (item: BarDatum, index: number) => void;
  valueFormatter?: (value: number | string, name?: string) => string;
  tickFormatter?: (value: number) => string;
}

export function BarChart({
  className,
  data,
  series = [{ dataKey: 'value', name: 'Value', color: CHART_COLORS[0] }],
  layout = 'horizontal',
  height = 240,
  barSize = 26,
  showLegend = false,
  showGrid = true,
  isLoading = false,
  yAxisWidth,
  activeName: controlledActiveName,
  onActiveChange,
  onBarClick,
  valueFormatter,
  tickFormatter,
}: SpectrumBarChartProps) {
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

  const isVertical = layout === 'vertical';
  const singleSeries = series.length === 1;

  return (
    <ChartFrame className={cn('flex flex-col', className)}>
      {showLegend ? (
        <ChartLegend
          items={series.map((s) => ({ label: s.name, color: s.color }))}
        />
      ) : null}

      {isLoading ? (
        <ChartLoadingBars count={data.length || 5} />
      ) : (
        <ChartPlotSurface height={height}>
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart
              data={data}
              layout={isVertical ? 'vertical' : 'horizontal'}
              margin={
                isVertical
                  ? { top: 6, right: 18, left: 6, bottom: 4 }
                  : { top: 10, right: 12, left: 0, bottom: 4 }
              }
              onMouseLeave={() => updateActive(null)}
            >
              {showGrid ? (
                <CartesianGrid
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                  vertical={isVertical}
                  horizontal={!isVertical}
                />
              ) : null}

              {isVertical ? (
                <>
                  <XAxis
                    type="number"
                    tickFormatter={tickFormatter}
                    tick={{ fill: 'var(--fg-3)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={yAxisWidth ?? 138}
                    tick={{ fill: 'var(--fg-2)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                </>
              ) : (
                <>
                  <XAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: 'var(--fg-2)', fontSize: 11, fontWeight: 500 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="number"
                    width={yAxisWidth ?? 48}
                    tickFormatter={tickFormatter}
                    tick={{ fill: 'var(--fg-3)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                </>
              )}

              <Tooltip
                cursor={{ fill: 'var(--bg-blush)', fillOpacity: 0.35 }}
                content={<ChartTooltipContent valueFormatter={valueFormatter} />}
                wrapperStyle={{ zIndex: 30, outline: 'none' }}
              />

              {series.map((s) => (
                <Bar
                  key={s.dataKey}
                  dataKey={s.dataKey}
                  name={s.name}
                  fill={s.color}
                  barSize={barSize}
                  radius={isVertical ? [0, 6, 6, 0] : [6, 6, 0, 0]}
                  isAnimationActive={isAnimationActive}
                  animationBegin={0}
                  animationDuration={animationDuration}
                  animationEasing="ease-out"
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={`${s.dataKey}-${entry.name}`}
                      fill={
                        singleSeries
                          ? entry.color ?? CHART_COLORS[idx % CHART_COLORS.length]
                          : s.color
                      }
                      style={{
                        opacity: markOpacity(activeName, entry.name),
                        transition: HOVER_TRANSITION,
                        cursor: 'pointer',
                      }}
                      onMouseEnter={() => updateActive(entry.name)}
                      onClick={() => onBarClick?.(entry, idx)}
                    />
                  ))}
                </Bar>
              ))}
            </RechartsBarChart>
          </ResponsiveContainer>
        </ChartPlotSurface>
      )}
    </ChartFrame>
  );
}

export function GroupedBarChart(props: SpectrumBarChartProps) {
  return <BarChart showLegend {...props} />;
}

export function HorizontalBarChart(props: SpectrumBarChartProps) {
  return <BarChart layout="vertical" {...props} />;
}

export default BarChart;
