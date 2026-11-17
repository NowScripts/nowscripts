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
  // If explicitly requested to be white-only or dark-only without dark: variants:
  const isAlwaysWhite = (textColor.includes('text-white') || textColor === 'white') && !textColor.includes('dark:');
  const isAlwaysDark = (textColor === 'black' || textColor === 'text-slate-900' || textColor === 'text-gray-900') && !textColor.includes('dark:');

  const hasExplicitHeight = className.includes('h-');

  return (
    <div className={`inline-flex items-center gap-1.5 ${hasExplicitHeight ? '' : 'h-5 sm:h-6'} ${className}`}>
      {isAlwaysWhite ? (
        <img
          src="/nowscripts-logo-white.png"
          alt="NowScripts"
          className="h-full w-auto object-contain select-none transition-opacity"
          loading="eager"
        />
      ) : isAlwaysDark ? (
        <img
          src="/nowscripts-logo-dark.png"
          alt="NowScripts"
          className="h-full w-auto object-contain select-none transition-opacity"
          loading="eager"
        />
      ) : (
        <>
          <img
            src="/nowscripts-logo-dark.png"
            alt="NowScripts"
            className="h-full w-auto object-contain select-none dark:hidden transition-opacity"
            loading="eager"
          />
          <img
            src="/nowscripts-logo-white.png"
            alt="NowScripts"
            className="h-full w-auto object-contain select-none hidden dark:block transition-opacity"
            loading="eager"
          />
        </>
      )}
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

