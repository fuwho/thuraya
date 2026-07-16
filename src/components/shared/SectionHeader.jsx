import { Sparkles } from "lucide-react";

export default function SectionHeader({ title, subtitle }) {
  return (
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
        <Sparkles className="text-amber-600" size={22} />
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
