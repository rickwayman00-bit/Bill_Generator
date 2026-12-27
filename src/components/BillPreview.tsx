import { forwardRef, useEffect, useRef, useState } from 'react';
import type { BillData } from '../types/bill';
import { RechargeTemplate } from './templates/RechargeTemplate';
import { FuelTemplate } from './templates/FuelTemplate';
import { ElectricityTemplate } from './templates/ElectricityTemplate';
import { WaterTemplate } from './templates/WaterTemplate';

interface BillPreviewProps {
  bill: BillData;
  zoomMode: 'fit' | number;
  compact?: boolean;
}

export const BillPreview = forwardRef<HTMLDivElement, BillPreviewProps>(function BillPreview(
  { bill, zoomMode, compact = false },
  forwardedRef
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerSheetRef = useRef<HTMLDivElement | null>(null);
  const [fitScale, setFitScale] = useState(compact ? 0.44 : 0.82);
  const [sheetHeight, setSheetHeight] = useState<number | undefined>(undefined);

  const logicalWidth = bill.templateStyle === 'thermal' ? 332 : 794;

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const availableW = containerRef.current.clientWidth - (compact ? 16 : 40);
      if (bill.templateStyle === 'thermal') {
        const s = Math.min(compact ? 0.92 : 1.08, Math.max(0.5, availableW / logicalWidth));
        setFitScale(s);
      } else {
        const s = Math.min(compact ? 0.9 : 1, Math.max(0.32, availableW / logicalWidth));
        setFitScale(s);
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [logicalWidth, bill.templateStyle, compact]);

  useEffect(() => {
    const el = innerSheetRef.current;
    if (!el) return;
    const measure = () => setSheetHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [bill]);

  const activeScale = zoomMode === 'fit' ? fitScale : zoomMode;

  const setRefs = (node: HTMLDivElement | null) => {
    innerSheetRef.current = node;
    if (typeof forwardedRef === 'function') {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  const renderTemplate = () => {
    switch (bill.category) {
      case 'recharge':
        return <RechargeTemplate bill={bill} />;
      case 'fuel':
        return <FuelTemplate bill={bill} />;
      case 'electricity':
        return <ElectricityTemplate bill={bill} />;
      case 'water':
        return <WaterTemplate bill={bill} />;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`w-full flex flex-col items-center overflow-x-auto ${
        compact ? 'py-2 px-2' : 'py-6 px-4'
      }`}
    >
      <div
        style={{
          width: logicalWidth * activeScale,
          height: sheetHeight ? sheetHeight * activeScale : undefined,
        }}
        className="relative shrink-0 transition-[width,height] duration-150"
      >
        <div
          ref={setRefs}
          style={{
            width: logicalWidth,
            transform: `scale(${activeScale})`,
            transformOrigin: 'top left',
          }}
          className={
            compact
              ? 'bg-[#ffffff]'
              : 'print-only-sheet bg-[#ffffff] shadow-[0_1px_3px_rgba(15,23,42,0.08),0_12px_32px_-8px_rgba(15,23,42,0.14)] ring-1 ring-[#cbd5e1]/80'
          }
        >
          {renderTemplate()}
        </div>
      </div>
    </div>
  );
});
