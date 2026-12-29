import { DEMO_DATA_NOTICE } from "@/lib/demo-data";
import { InfoIcon } from "./Icons";

export function DemoBanner({ text = DEMO_DATA_NOTICE }: { text?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-blue-400/20 bg-blue-500/[0.08] px-3.5 py-2.5 text-xs text-blue-100/90 backdrop-blur-md sm:items-center">
      <InfoIcon size={15} className="mt-0.5 shrink-0 text-sky-400 sm:mt-0" />
      <p className="leading-relaxed">
        <span className="font-semibold text-sky-300">Demo Mode:</span> {text}
      </p>
    </div>
  );
}
