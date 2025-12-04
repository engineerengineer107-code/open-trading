
import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, Time, AreaSeries, LineWidth } from 'lightweight-charts';
import { DataPoint, Theme } from '../types';

interface TradingChartProps {
    data: DataPoint[];
    symbol: string;
    theme?: Theme;
    activeTrades?: any[]; // Can be typed more specifically if needed for markers
}

const TradingChart: React.FC<TradingChartProps> = ({ data, symbol, theme = 'dark', activeTrades }) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        const chartOptions = {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: theme === 'dark' ? '#94a3b8' : '#334155',
            },
            grid: {
                vertLines: { color: theme === 'dark' ? '#1e293b' : '#e2e8f0' },
                horzLines: { color: 'transparent' }, // Changed to transparent as per common practice for cleaner look
            },
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
            timeScale: {
                timeVisible: true,
                secondsVisible: true,
                borderColor: theme === 'dark' ? '#334155' : '#cbd5e1',
            },
            rightPriceScale: {
                borderColor: theme === 'dark' ? '#334155' : '#cbd5e1',
            },
            crosshair: {
                mode: 1, // CrosshairMode.Normal
                vertLine: {
                    width: 1 as LineWidth,
                    color: '#3b82f6',
                    style: 3, // LineStyle.Dashed
                    labelBackgroundColor: '#3b82f6',
                },
                horzLine: {
                    width: 1 as LineWidth,
                    color: '#3b82f6',
                    style: 3, // LineStyle.Dashed
                    labelBackgroundColor: '#3b82f6',
                },
            },
        };

        const chart = createChart(chartContainerRef.current, chartOptions);
        chartRef.current = chart;

        const areaSeries = chart.addSeries(AreaSeries, {
            lineColor: '#3b82f6',
            topColor: 'rgba(59, 130, 246, 0.4)',
            bottomColor: 'rgba(59, 130, 246, 0.0)',
            lineWidth: 2,
        });
        seriesRef.current = areaSeries;

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth, height: chartContainerRef.current.clientHeight });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [theme]);

    useEffect(() => {
        if (seriesRef.current && data.length > 0) {
            // Format data for lightweight-charts
            // It expects { time: number | string, value: number }
            // Time must be ascending unique

            // We need to ensure data is sorted and unique
            const sortedData = [...data].sort((a, b) => a.timestamp - b.timestamp);

            // Lightweight charts expects seconds for unix timestamp
            const chartData = sortedData.map(d => ({
                time: (d.timestamp / 1000) as Time,
                value: d.price
            }));

            // Check for duplicates (simple check)
            const uniqueData = [];
            let lastTime = 0;
            for (const item of chartData) {
                if (Number(item.time) > lastTime) {
                    uniqueData.push(item);
                    lastTime = Number(item.time);
                }
            }

            seriesRef.current.setData(uniqueData);

            // Fit content if it's the initial load or symbol change
            // chartRef.current?.timeScale().fitContent(); 
            // Better to just scroll to end?
            // chartRef.current?.timeScale().scrollToRealTime();
        }
    }, [data]);

    return (
        <div className="w-full h-full relative group">
            <div ref={chartContainerRef} className="w-full h-full" />
            <div className="absolute top-4 left-4 z-20 pointer-events-none">
                <h3 className="text-2xl font-black text-white drop-shadow-lg">{symbol}</h3>
                {data.length > 0 && (
                    <p className="text-lg font-mono text-trade-accent font-bold">
                        ${data[data.length - 1].price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 })}
                    </p>
                )}
            </div>
        </div>
    );
};

export default TradingChart;
