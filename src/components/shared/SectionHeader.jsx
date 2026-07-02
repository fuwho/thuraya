import { Sparkles } from "lucide-react";

export default function SectionHeader({ title, subtitle }) {
  return (
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
        <Sparkles className="text-star-400" size={22} />
        {title}
      </h1>
      <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
    </div>
  );
}
