import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { AlertCircle } from 'lucide-react';

export interface MermaidConfig {
  theme: 'base' | 'default' | 'neutral' | 'dark' | 'forest';
  curve: 'basis' | 'linear' | 'step' | 'cardinal' | 'monotoneX';
  primaryColor: string;
  primaryBorderColor: string;
  primaryTextColor: string;
  lineColor: string;
  fontFamily: string;
  fontSize: string;
}

interface MermaidProps {
  chart: string;
  config: MermaidConfig;
  id?: string;
}

const isValidHex = (hex: string) => {
  return /^#([A-Fa-f0-9]{3}){1,2}$/.test(hex);
};

const Mermaid: React.FC<MermaidProps> = ({ chart, config, id = 'mermaid-chart' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  const getThemeVariables = () => {
    return {
      primaryColor: isValidHex(config.primaryColor) ? config.primaryColor : '#ffffff',
      primaryTextColor: isValidHex(config.primaryTextColor) ? config.primaryTextColor : '#1f2937',
      primaryBorderColor: isValidHex(config.primaryBorderColor) ? config.primaryBorderColor : '#d1d5db',
      lineColor: isValidHex(config.lineColor) ? config.lineColor : '#9ca3af',
      fontFamily: config.fontFamily,
      fontSize: config.fontSize,
    };
  };

  useEffect(() => {
    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: config.theme,
        themeVariables: getThemeVariables(),
        securityLevel: 'loose',
        fontFamily: config.fontFamily,
        flowchart: {
          htmlLabels: true,
          curve: config.curve,
        },
        sequence: {
          diagramMarginX: 50,
          diagramMarginY: 10,
          actorMargin: 50,
          width: 150,
          height: 65,
          boxMargin: 10,
          boxTextMargin: 5,
          noteMargin: 10,
          messageMargin: 35,
          mirrorActors: true,
          useMaxWidth: true,
        },
        gantt: {
          titleTopMargin: 25,
          barHeight: 20,
          barGap: 4,
          topPadding: 50,
          leftPadding: 75,
          gridLineStartPadding: 35,
          fontSize: 11,
          axisFormat: '%Y-%m-%d',
        }
      });
    } catch (e) {
      console.error('Mermaid initialization error:', e);
    }
  }, [config]);

  useEffect(() => {
    const renderChart = async () => {
      if (!ref.current || !chart) return;

      try {
        setError(null);
        // Generate a unique ID for each render to avoid conflicts
        const uniqueId = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        
        // Re-initialize before each render to ensure latest config is applied
        mermaid.initialize({
          startOnLoad: false,
          theme: config.theme,
          themeVariables: getThemeVariables(),
          flowchart: { curve: config.curve }
        });

        const { svg } = await mermaid.render(uniqueId, chart);
        if (ref.current) {
          ref.current.innerHTML = svg;
          const svgElement = ref.current.querySelector('svg');
          if (svgElement) {
            svgElement.style.maxWidth = '100%';
            svgElement.style.height = 'auto';
          }
        }
      } catch (err: any) {
        console.error('Mermaid rendering error:', err);
        setError('Invalid Mermaid syntax. Please check your code.');
      }
    };

    const timeoutId = setTimeout(renderChart, 200);
    return () => clearTimeout(timeoutId);
  }, [chart, config]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      {error && (
        <div className="absolute top-4 left-4 right-4 z-10 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}
      <div 
        ref={ref} 
        className="mermaid-container flex justify-center items-center w-full h-full overflow-auto p-8"
      />
    </div>
  );
};

export default Mermaid;
