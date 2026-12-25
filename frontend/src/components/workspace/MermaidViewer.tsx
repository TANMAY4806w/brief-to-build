"use client";

import { Check, Copy, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";

interface MermaidViewerProps {
  chart: string;
}

export function MermaidViewer({ chart }: MermaidViewerProps) {
  const uniqueId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [renderError, setRenderError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "strict",
          flowchart: { useMaxWidth: true },
        });
        const { svg: rendered } = await mermaid.render(
          `mermaid-${uniqueId}-${Date.now()}`,
          chart
        );
        if (!cancelled) {
          setSvg(rendered);
          setRenderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : "Failed to render diagram."
          );
        }
      }
    }
    void renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, uniqueId]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(chart);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-[#CBD5E1] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <span className="font-mono text-xs font-semibold text-[#0F172A]">
          Cloud Topology (Mermaid)
        </span>
        <div className="no-print flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
            aria-label="Zoom out diagram"
            className="cursor-pointer rounded border border-[#CBD5E1] bg-white p-1.5 text-[#475569] hover:text-[#0F172A]"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-[11px] text-[#475569] tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
            aria-label="Zoom in diagram"
            className="cursor-pointer rounded border border-[#CBD5E1] bg-white p-1.5 text-[#475569] hover:text-[#0F172A]"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset diagram zoom"
            className="cursor-pointer rounded border border-[#CBD5E1] bg-white p-1.5 text-[#475569] hover:text-[#0F172A]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <IndustrialButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopy()}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Mermaid</span>
              </>
            )}
          </IndustrialButton>
        </div>
      </div>

      <div className="overflow-auto bg-white p-5">
        {renderError ? (
          <pre className="rounded bg-[#F8FAFC] p-3 font-mono text-xs text-[#BE123C]">
            {renderError}
            {"\n\n"}
            {chart}
          </pre>
        ) : svg ? (
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
            className="transition-transform duration-150"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="py-10 text-center font-mono text-xs text-[#64748B]">
            Rendering architecture topology...
          </div>
        )}
      </div>
    </div>
  );
}
