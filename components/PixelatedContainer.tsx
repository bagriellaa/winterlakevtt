
import { type FC, type ReactNode } from 'react';

interface PixelatedContainerProps {
  children: ReactNode;
  title?: string;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
}

const PixelatedContainer: FC<PixelatedContainerProps> = ({ children, title, className = '', titleClassName = '', contentClassName = '' }) => {
  return (
    <div className={`bg-[#003459] border-4 border-[#00171f] p-1 ${className}`}>
      <div className={`bg-[#e4d5b7] border-4 border-[#00171f] text-[#00171f] relative h-full flex flex-col`}>
        {title && (
          <div className={`absolute -top-5 left-2 bg-[#003459] text-[#e4d5b7] px-4 py-0 border-4 border-[#00171f] ${titleClassName}`}>
            <h2 className="text-2xl">{title}</h2>
          </div>
        )}
        {/* Added flex-grow and min-h-0 to ensure the content area expands and allows children to scroll */}
        <div className={`p-4 flex-grow min-h-0 ${contentClassName}`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default PixelatedContainer;
