import React, { useRef, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ImageUploaderProps {
  onImageUpload: (files: File[]) => void;
  imageUrls: string[];
  selectedIndices: Set<number>;
  onSelectionChange: (indices: Set<number>) => void;
  onDeleteImage: (index: number) => void;
  onDeleteAll: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageUpload,
  imageUrls,
  selectedIndices,
  onSelectionChange,
  onDeleteImage,
  onDeleteAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      onImageUpload(files.filter(file => file.type.startsWith('image/')));
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
      onImageUpload(files);
    }
  };
  
  const handleContainerClick = () => {
      if(imageUrls.length === 0){
          handleClick();
      }
  }
  
  const handleImageClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (e.metaKey || e.ctrlKey) {
        const newIndices = new Set(selectedIndices);
        if (newIndices.has(index)) {
            newIndices.delete(index);
        } else {
            newIndices.add(index);
        }
        onSelectionChange(newIndices);
    } else {
        if (selectedIndices.has(index) && selectedIndices.size === 1) {
            onSelectionChange(new Set());
        } else {
            onSelectionChange(new Set([index]));
        }
    }
  };

  const handleSelectAll = () => {
    const allIndices = new Set(imageUrls.map((_, i) => i));
    onSelectionChange(allIndices);
  };

  const handleClearSelection = () => {
    onSelectionChange(new Set());
  };

  return (
    <div
      className={`w-full transition-all duration-300 ${isDragging ? 'bg-gray-800/50' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
      />

      {imageUrls.length === 0 ? (
        <div
          className={`h-64 border-2 border-dashed rounded-lg flex items-center justify-center text-gray-400 cursor-pointer hover:border-purple-500 hover:bg-gray-800/50 relative group ${isDragging ? 'border-purple-500' : 'border-gray-600'}`}
          onClick={handleContainerClick}
        >
          <div className="text-center">
            <UploadIcon className="w-12 h-12 mx-auto mb-2" />
            <p className="font-semibold">Click or drag & drop to upload images</p>
            <p className="text-sm text-gray-500">Up to 500 files (PNG, JPG, etc.)</p>
          </div>
        </div>
      ) : (
        <div>
           <div className="flex justify-between items-center mb-2 px-2">
              <p className="text-sm text-gray-400 font-medium">
                {selectedIndices.size} / {imageUrls.length} selected
              </p>
              <div className="flex items-center gap-4">
                <button onClick={handleSelectAll} className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors">Select All</button>
                <button onClick={handleClearSelection} className="text-sm font-semibold text-gray-400 hover:text-gray-300 transition-colors">Clear Selection</button>
                <button onClick={onDeleteAll} className="text-sm font-semibold text-red-500 hover:text-red-400 transition-colors">Clear All</button>
              </div>
            </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 max-h-[24rem] overflow-y-auto p-2 bg-gray-900/50 rounded-lg border border-gray-700">
            {imageUrls.map((url, index) => (
              <div key={url} className="relative group aspect-square rounded-md overflow-hidden">
                <img
                  src={url}
                  alt={`Uploaded preview ${index + 1}`}
                  className={`w-full h-full object-cover cursor-pointer border-2 transition-all ${selectedIndices.has(index) ? 'border-purple-500 scale-105' : 'border-transparent'}`}
                  onClick={(e) => handleImageClick(e, index)}
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteImage(index);
                  }}
                  className="absolute top-1 right-1 bg-black/50 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                  aria-label={`Delete image ${index + 1}`}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
                 <div className="absolute bottom-0 left-0 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded-tr-md">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
           <button onClick={handleClick} className="mt-4 w-full text-center py-2.5 px-5 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors">
                Add More Images...
            </button>
        </div>
      )}
    </div>
  );
};