You are given a task to integrate an existing React component in the codebase



The codebase should support:

\- shadcn project structure  

\- Tailwind CSS

\- Typescript



If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.



Determine the default path for components and styles. 

If default path for components is not /components/ui, provide instructions on why it's important to create this folder

Copy-paste this component to /components/ui folder:

```tsx

pie-chart.tsx

"use client";



import \* as React from "react";

import {

&#x20; Cell,

&#x20; Pie,

&#x20; PieChart as RechartsPieChart,

&#x20; ResponsiveContainer,

&#x20; Tooltip,

} from "recharts";

import { cn } from "@/lib/utils";

import {

&#x20; BROWSER\_SHARE,

&#x20; CHART\_COLORS,

&#x20; ChartFrame,

&#x20; ChartGlowFilter,

&#x20; ChartLegend,

&#x20; ChartLoadingBars,

&#x20; ChartPlotSurface,

&#x20; ChartTooltipContent,

&#x20; HOVER\_TRANSITION,

&#x20; markOpacity,

&#x20; useChartId,

&#x20; useChartMotion,

} from "./pie-chart-utils/chart-kit";



export interface SpectrumPieChartProps {

&#x20; className?: string;

&#x20; data?: typeof BROWSER\_SHARE;

&#x20; innerRadius?: number;

&#x20; paddingAngle?: number;

&#x20; cornerRadius?: number;

&#x20; showLabels?: boolean;

&#x20; glowing?: boolean;

&#x20; isLoading?: boolean;

&#x20; showLegend?: boolean;

}



export function PieChart({

&#x20; className,

&#x20; data = BROWSER\_SHARE,

&#x20; innerRadius = 0,

&#x20; paddingAngle = 2,

&#x20; cornerRadius = 6,

&#x20; showLabels = false,

&#x20; glowing = false,

&#x20; isLoading = false,

&#x20; showLegend = true,

}: SpectrumPieChartProps) {

&#x20; const id = useChartId("pie");

&#x20; const { isAnimationActive, animationDuration } = useChartMotion();

&#x20; const \[activeName, setActiveName] = React.useState<string | null>(null);

&#x20; const glowId = `${id}-glow`;

&#x20; const rows = data.map((item, index) => ({

&#x20;   ...item,

&#x20;   fill: CHART\_COLORS\[index % CHART\_COLORS.length],

&#x20; }));



&#x20; return (

&#x20;   <ChartFrame className={cn("flex flex-col", className)}>

&#x20;     {showLegend ? (

&#x20;       <ChartLegend

&#x20;         items={rows.map((item) => ({ label: item.name, color: item.fill }))}

&#x20;       />

&#x20;     ) : null}

&#x20;     {isLoading ? (

&#x20;       <ChartLoadingBars count={6} />

&#x20;     ) : (

&#x20;       <ChartPlotSurface>

&#x20;         <ResponsiveContainer width="100%" height="100%">

&#x20;           <RechartsPieChart>

&#x20;             <defs>{glowing ? <ChartGlowFilter id={glowId} /> : null}</defs>

&#x20;             <Tooltip content={<ChartTooltipContent />} />

&#x20;             <Pie

&#x20;               data={rows}

&#x20;               dataKey="value"

&#x20;               nameKey="name"

&#x20;               innerRadius={innerRadius}

&#x20;               outerRadius="78%"

&#x20;               paddingAngle={paddingAngle}

&#x20;               cornerRadius={cornerRadius}

&#x20;               isAnimationActive={isAnimationActive}

&#x20;               animationDuration={animationDuration}

&#x20;               animationEasing="ease-out"

&#x20;               label={

&#x20;                 showLabels

&#x20;                   ? ({ name, percent }) =>

&#x20;                       `${name} ${Math.round((percent ?? 0) \* 100)}%`

&#x20;                   : false

&#x20;               }

&#x20;               labelLine={showLabels}

&#x20;               filter={glowing ? `url(#${glowId})` : undefined}

&#x20;               onMouseLeave={() => setActiveName(null)}

&#x20;             >

&#x20;               {rows.map((item) => (

&#x20;                 <Cell

&#x20;                   key={item.name}

&#x20;                   fill={item.fill}

&#x20;                   stroke="var(--spectrum-chart-surface)"

&#x20;                   strokeWidth={1.5}

&#x20;                   style={{

&#x20;                     opacity: markOpacity(activeName, item.name),

&#x20;                     transition: HOVER\_TRANSITION,

&#x20;                     cursor: "pointer",

&#x20;                   }}

&#x20;                   onMouseEnter={() => setActiveName(item.name)}

&#x20;                 />

&#x20;               ))}

&#x20;             </Pie>

&#x20;           </RechartsPieChart>

&#x20;         </ResponsiveContainer>

&#x20;       </ChartPlotSurface>

&#x20;     )}

&#x20;   </ChartFrame>

&#x20; );

}



export function DefaultPieChart(props: SpectrumPieChartProps) {

&#x20; return <PieChart {...props} />;

}



export function DonutPieChart(props: SpectrumPieChartProps) {

&#x20; return <PieChart innerRadius={62} {...props} />;

}



export function PaddedPieChart(props: SpectrumPieChartProps) {

&#x20; return (

&#x20;   <PieChart innerRadius={58} paddingAngle={6} cornerRadius={10} {...props} />

&#x20; );

}



export function LabeledPieChart(props: SpectrumPieChartProps) {

&#x20; return <PieChart innerRadius={54} showLabels {...props} />;

}



export function GlowingPieChart(props: SpectrumPieChartProps) {

&#x20; return <PieChart innerRadius={62} glowing {...props} />;

}



export default PieChart;





demo.tsx

import PieChart from "@/components/ui/pie-chart";



export default function PieChartDemo() {

&#x20; return (

&#x20;   <div className="flex w-full items-center justify-center p-10">

&#x20;     <div className="w-full max-w-md">

&#x20;       <PieChart />

&#x20;     </div>

&#x20;   </div>

&#x20; );

}



```



Install NPM dependencies:

```bash

recharts

```



Implementation Guidelines

&#x20;1. Analyze the component structure and identify all required dependencies

&#x20;2. Review the component's argumens and state

&#x20;3. Identify any required context providers or hooks and install them

&#x20;4. Questions to Ask

&#x20;- What data/props will be passed to this component?

&#x20;- Are there any specific state management requirements?

&#x20;- Are there any required assets (images, icons, etc.)?

&#x20;- What is the expected responsive behavior?

&#x20;- What is the best place to use this component in the app?



Steps to integrate

&#x20;0. Copy paste all the code above in the correct directories

&#x20;1. Install external dependencies

&#x20;2. Fill image assets with Unsplash stock images you know exist

&#x20;3. Use lucide-react icons for svgs or logos if component requires them



