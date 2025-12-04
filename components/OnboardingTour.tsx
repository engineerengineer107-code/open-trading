
import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft, Info } from 'lucide-react';

interface Step {
  target: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

interface OnboardingTourProps {
  isActive: boolean;
  onComplete: () => void;
}

const STEPS: Step[] = [
  {
    target: 'center',
    title: 'Welcome to Open trading',
    content: 'Your professional platform for binary options trading with AI-powered insights. Let\'s take a quick tour to get you started.',
    position: 'center'
  },
  {
    target: '[data-tour="sidebar"]',
    title: 'Navigation Hub',
    content: 'Access your active trades, trade history, events, and account settings from this sidebar.',
    position: 'right'
  },
  {
    target: '[data-tour="asset-selector"]',
    title: 'Select Asset',
    content: 'Choose from Crypto, Forex, or Stocks. Pay attention to the payout percentage (e.g., 82%)—this determines your profit on a winning trade.',
    position: 'left'
  },
  {
    target: '[data-tour="chart-area"]',
    title: 'Market Analysis',
    content: 'Watch real-time price movements here. Spot trends and patterns to make informed decisions.',
    position: 'center'
  },
  {
    target: '[data-tour="ai-assistant"]',
    title: 'Gemini AI Assistant',
    content: 'Not sure about the trend? Click here to get a real-time technical analysis powered by Google Gemini AI.',
    position: 'right'
  },
  {
    target: '[data-tour="trade-inputs"]',
    title: 'Configure Your Trade',
    content: 'Set your investment amount and duration. Adjusting these allows you to manage your risk and strategy.',
    position: 'left'
  },
  {
    target: '[data-tour="trade-actions"]',
    title: 'Place Prediction',
    content: 'Predict the market direction. Press UP if you think the price will rise, or DOWN if you think it will fall.',
    position: 'left'
  }
];

const OnboardingTour: React.FC<OnboardingTourProps> = ({ isActive, onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!isActive) return;

    const updateRect = () => {
      const step = STEPS[currentStepIndex];
      if (step.target === 'center') {
        setRect(null);
        return;
      }

      const el = document.querySelector(step.target);
      if (el) {
        const newRect = el.getBoundingClientRect();
        // Only update if rect actually changed to prevent loops
        setRect(prev => {
            if (!prev) return newRect;
            if (prev.x === newRect.x && prev.y === newRect.y && prev.width === newRect.width) return prev;
            return newRect;
        });
      }
    };

    updateRect();
    
    // Handle window resize
    window.addEventListener('resize', updateRect);
    // Small delay to allow for rendering shifts
    const timer = setTimeout(updateRect, 100);

    return () => {
        window.removeEventListener('resize', updateRect);
        clearTimeout(timer);
    };
  }, [currentStepIndex, isActive]);

  if (!isActive) return null;

  const step = STEPS[currentStepIndex];
  const isLastStep = currentStepIndex === STEPS.length - 1;

  const handleNext = () => {
    if (currentStepIndex < STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  // Dynamic Styles for Tooltip
  let tooltipStyle: React.CSSProperties = {};
  
  if (!rect) {
    tooltipStyle = {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
    };
  } else {
      switch (step.position) {
        case 'top':
            tooltipStyle = { top: rect.top, left: rect.left + rect.width / 2, transform: 'translate(-50%, -100%) translateY(-20px)' };
            break;
        case 'bottom':
            tooltipStyle = { top: rect.bottom, left: rect.left + rect.width / 2, transform: 'translate(-50%, 20px)' };
            break;
        case 'left':
            tooltipStyle = { top: rect.top + rect.height / 2, left: rect.left, transform: 'translate(-100%, -50%) translateX(-20px)' };
            break;
        case 'right':
            tooltipStyle = { top: rect.top + rect.height / 2, left: rect.right, transform: 'translate(0, -50%) translateX(20px)' };
            break;
        case 'center':
            tooltipStyle = { top: rect.top + rect.height / 2, left: rect.left + rect.width/2, transform: 'translate(-50%, -50%)' };
            break;
      }
      
      // Simple boundary check (very basic)
      if (step.position === 'left' && rect.left < 350) {
         // If element is too far left, flip to right
          tooltipStyle = { top: rect.top + rect.height / 2, left: rect.right, transform: 'translate(0, -50%) translateX(20px)' };
      }
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {/* Backdrop with Spotlight Effect */}
      <div className="absolute inset-0 transition-all duration-500 ease-in-out" style={{ background: 'rgba(0,0,0,0.6)' }}>
        {rect && (
            <div 
                className="absolute transition-all duration-500 ease-in-out rounded-lg"
                style={{
                    top: rect.top - 4,
                    left: rect.left - 4,
                    width: rect.width + 8,
                    height: rect.height + 8,
                    boxShadow: '0 0 0 9999px rgba(12, 14, 20, 0.85), 0 0 20px rgba(0,0,0,0.5)',
                    border: '2px solid rgba(41, 98, 255, 0.5)'
                }}
            />
        )}
      </div>

      {/* Tooltip Card */}
      <div 
        className="absolute bg-[#1e222d] border border-[#2d3446] rounded-xl p-6 shadow-2xl w-[340px] flex flex-col gap-4 transition-all duration-500 ease-in-out"
        style={tooltipStyle}
      >
        <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-trade-accent/10 flex items-center justify-center text-trade-accent">
                    <Info className="w-4 h-4" />
                </div>
                <h3 className="text-white font-bold text-lg">{step.title}</h3>
            </div>
            <button onClick={handleSkip} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
            </button>
        </div>
        
        <p className="text-slate-400 text-sm leading-relaxed">
            {step.content}
        </p>

        <div className="flex items-center justify-between mt-2">
            <div className="flex gap-1">
                {STEPS.map((_, i) => (
                    <div 
                        key={i} 
                        className={`w-2 h-2 rounded-full transition-colors ${i === currentStepIndex ? 'bg-trade-accent' : 'bg-slate-700'}`} 
                    />
                ))}
            </div>
            <div className="flex gap-2">
                {currentStepIndex > 0 && (
                    <button 
                        onClick={handlePrev}
                        className="px-3 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                    >
                        Back
                    </button>
                )}
                <button 
                    onClick={handleNext}
                    className="px-4 py-2 bg-trade-accent hover:bg-blue-600 text-white text-sm font-bold rounded-lg flex items-center gap-1 transition-colors shadow-lg shadow-blue-900/20"
                >
                    {isLastStep ? 'Get Started' : 'Next'}
                    {!isLastStep && <ChevronRight className="w-4 h-4" />}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTour;
