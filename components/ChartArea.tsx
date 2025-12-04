import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { DataPoint, Trade, TradeDirection } from '../types';

interface ChartAreaProps {
  data: DataPoint[];
  symbol: string;
  activeTrades: Trade[];
}

const ChartArea: React.FC<ChartAreaProps> = ({ data, symbol, activeTrades }) => {
  const currentPrice = data.length > 0 ? data[data.length - 1].price : 0;
  const isUp = data.length > 1 && data[data.length - 1].price >= data[data.length - 2].price;

  // Determine domain for Y-Axis to keep chart centered nicely
  const minPrice = Math.min(...data.map(d => d.price));
  const maxPrice = Math.max(...data.map(d => d.price));
  const range = maxPrice - minPrice;
  const padding = range * 0.3; // 30% padding for a centered look

  return (
    <div className="relative w-full h-full bg-trade-bg flex flex-col overflow-hidden">
      {/* Background Watermark or Grid Effect could go here */}
      
      {/* Asset Info Overlay */}
      <div className="absolute top-6 left-6 z-10">
        <div className="flex flex-col">
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            {symbol}
            <span className="text-xs bg-trade-surface px-2 py-0.5 rounded text-trade-muted font-normal">Real-time</span>
          </h2>
          <div className="flex items-center gap-3 mt-1">
             <span className={`text-3xl font-mono font-bold tracking-tighter ${isUp ? 'text-trade-up' : 'text-trade-down'}`}>
                {currentPrice.toFixed(5)}
             </span>
             <div className={`flex items-center px-2 py-0.5 rounded text-xs font-bold ${isUp ? 'bg-trade-up/10 text-trade-up' : 'bg-trade-down/10 text-trade-down'}`}>
                {isUp ? '▲' : '▼'}
             </div>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full h-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2962ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2962ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#2d3446" strokeDasharray="3 3" vertical={true} horizontal={true} strokeOpacity={0.2} />
            <XAxis dataKey="time" hide={true} />
            <YAxis 
              domain={[minPrice - padding, maxPrice + padding]} 
              orientation="right" 
              tick={{ fill: '#808b9f', fontSize: 11, fontFamily: 'monospace' }}
              tickFormatter={(val) => val.toFixed(5)}
              stroke="transparent"
              width={70}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#181b23', 
                borderColor: '#2d3446', 
                color: '#e0e0e0',
                borderRadius: '8px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)' 
              }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number) => [value.toFixed(5), 'Price']}
              cursor={{ stroke: '#fff', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            
            {/* Render active trade lines */}
            {activeTrades.map((trade) => (
              <ReferenceLine 
                key={trade.id} 
                y={trade.entryPrice} 
                stroke={trade.direction === TradeDirection.UP ? '#00e396' : '#ff4560'} 
                strokeDasharray="2 2"
                strokeWidth={1}
              >
              </ReferenceLine>
            ))}

            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#2962ff" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              isAnimationActive={false} 
            />
            
            {/* Current Price Line - Dashed */}
            <ReferenceLine 
              y={currentPrice} 
              stroke="#fff" 
              strokeDasharray="2 2"
              strokeOpacity={0.4}
            />
            
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Pulsing Dot Effect at current price (visual approximation via absolute positioning could be added if we had exact coordinates, but Recharts handles the line end well) */}
    </div>
  );
};

export default ChartArea;