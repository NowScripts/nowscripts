export const BrandLogo = ({ 
  className = "", 
  textColor = "text-slate-900", 
  dotColor,
  showDot = false,
  hideTextOnMobile = false
}: { 
  className?: string; 
  hideTextOnMobile?: boolean; 
  textColor?: string; 
  dotColor?: string;
  showDot?: boolean;
}) => {
  const isLightText = textColor.includes('text-white') || 
                      textColor.includes('text-gray-100') || 
                      textColor.includes('text-slate-100') ||
                      textColor.includes('E8DCCF') ||
                      textColor.includes('F5F5F5') ||
                      textColor.includes('D4D4D4') ||
                      textColor.includes('mono') ||
                      textColor === 'white';

  const hasExplicitHeight = className.includes('h-');

  return (
    <div className={`inline-flex items-center gap-1.5 ${hasExplicitHeight ? '' : 'h-5 sm:h-6'} ${className}`}>
      <img
        src={isLightText ? "/nowscripts-logo-white.png" : "/nowscripts-logo-dark.png"}
        alt="NowScripts"
        className="h-full w-auto object-contain select-none transition-opacity"
        loading="eager"
      />
      {showDot && dotColor && <span className={`w-1.5 h-1.5 rounded-full ${dotColor} flex-shrink-0`} />}
    </div>
  );
};

export const BrandIconOnly = ({ className = "" }: { className?: string }) => {
  const hasExplicitHeight = className.includes('h-');
  return (
    <div className={`flex items-center justify-center ${hasExplicitHeight ? '' : 'h-8 w-8'} ${className}`}>
      <img 
        src="/icon-192.png" 
        alt="NowScripts" 
        className="h-full w-auto object-contain rounded-xl shadow-sm select-none" 
      />
    </div>
  );
};

