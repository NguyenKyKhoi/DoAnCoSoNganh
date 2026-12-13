export default function BrandLogo({ subtitle = "", showText = true, size = "md" }) {
  const titleSize = size === "sm" ? "text-base" : "text-xl";

  if (!showText) {
    return (
      <span className="text-sm font-extrabold tracking-tight text-blue-400 select-none">
        R<span className="text-white">S</span>
      </span>
    );
  }

  return (
    <div className="leading-tight select-none">
      <div className={`${titleSize} font-extrabold tracking-tight text-blue-400`}>
        RAM<span className="text-white">Store</span>
      </div>
      {subtitle && (
        <span className="text-[11px] text-slate-400 font-normal block">{subtitle}</span>
      )}
    </div>
  );
}
