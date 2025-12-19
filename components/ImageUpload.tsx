
import { type FC, useRef, type ChangeEvent } from 'react';

interface ImageUploadProps {
  onUpload: (urlOrBase64: string) => void;
  currentImage?: string;
  label?: string;
  small?: boolean;
}

const ImageUpload: FC<ImageUploadProps> = ({ onUpload, currentImage = '', label, small = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        onUpload(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    onUpload(event.target.value);
  }
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  if (small) {
    return (
      <div className="flex items-center gap-2 w-full">
        <button
          type="button"
          onClick={triggerFileSelect}
          className="w-16 h-12 bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] flex items-center justify-center cursor-pointer hover:bg-[#c1b294] transition-colors flex-shrink-0"
        >
          {currentImage ? (
              <img src={currentImage} alt="Preview" className="max-w-full max-h-full object-contain" />
          ) : (
              <span className="text-xs text-center">Upload</span>
          )}
        </button>
        <input
            type="text"
            value={currentImage}
            onChange={handleUrlChange}
            placeholder="or paste URL"
            className="flex-grow bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-1 text-sm focus:outline-none min-w-0"
        />
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
      </div>
    );
  }

  return (
    <div>
        {label && <label className="block mb-1">{label}</label>}
        <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerFileSelect}
              className="w-24 h-20 bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] flex items-center justify-center cursor-pointer hover:bg-[#c1b294] transition-colors flex-shrink-0"
            >
              {currentImage ? (
                  <img src={currentImage} alt="Preview" className="max-w-full max-h-full object-contain" />
              ) : (
                  <span className="text-center">Upload</span>
              )}
            </button>
            <input
                type="text"
                value={currentImage}
                onChange={handleUrlChange}
                placeholder="or paste image URL"
                className="w-full bg-[#d1c2a4] border-2 border-[#00171f] text-[#00171f] p-2 focus:outline-none"
            />
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        </div>
    </div>
  );
};

export default ImageUpload;
