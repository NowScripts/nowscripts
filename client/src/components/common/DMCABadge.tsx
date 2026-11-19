import { useEffect } from "react";

interface DMCABadgeProps {
  className?: string;
}

export function DMCABadge({ className = "" }: DMCABadgeProps) {
  useEffect(() => {
    const scriptId = "dmca-badge-helper";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://images.dmca.com/Badges/DMCABadgeHelper.min.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <a
      href="//www.dmca.com/Protection/Status.aspx?ID=151d6fcf-065c-4df0-a5ee-7dfdcb87b19e"
      title="DMCA.com Protection Status"
      className={`dmca-badge inline-flex items-center transition-opacity hover:opacity-85 ${className}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        src="https://images.dmca.com/Badges/dmca-badge-w200-5x1-01.png?ID=151d6fcf-065c-4df0-a5ee-7dfdcb87b19e"
        alt="DMCA.com Protection Status"
        className="h-[24px] w-auto"
        loading="lazy"
      />
    </a>
  );
}
