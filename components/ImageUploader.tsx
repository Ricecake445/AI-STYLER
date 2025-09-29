
import React, { useState, useCallback } from 'react';
import type { ImageFile } from '../types';
import { GOOD_PHOTO_GUIDELINES } from '../constants';
import PhotoIcon from './icons/PhotoIcon';
import CheckIcon from './icons/CheckIcon';

interface ImageUploaderProps {
  onImageUpload: (imageFile: ImageFile) => void;
  disabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (files: FileList | null) => {
    if (!consentGiven) {
        setError("이미지 활용에 동의해주세요.");
        return;
    }
    if (files && files.length > 0) {
      const file = files[0];
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
          setError("JPEG 또는 PNG 파일만 업로드할 수 있습니다.");
          return;
      }
      const dataUrl = URL.createObjectURL(file);
      onImageUpload({ file, dataUrl });
      setError(null);
    }
  };
  
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [consentGiven]);

  return (
    <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-lg border border-slate-200">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">스타일 분석기</h2>
        <p className="text-slate-500 mt-2">전신 사진을 업로드하고 AI 스타일 제안을 받아보세요.</p>
      </div>
      
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200 ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <PhotoIcon className="w-10 h-10 mb-3 text-slate-400" />
          <p className="mb-2 text-sm text-slate-500">
            <span className="font-semibold">클릭하여 업로드</span> 또는 드래그 앤 드롭
          </p>
          <p className="text-xs text-slate-500">JPEG, PNG 형식</p>
        </div>
        <input 
          id="dropzone-file" 
          type="file" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          onChange={(e) => handleFileChange(e.target.files)}
          accept="image/jpeg, image/png"
          disabled={disabled || !consentGiven}
        />
      </div>

      <div className="mt-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-600 text-center">사진 촬영 가이드</h3>
        <ul className="text-xs text-slate-500 space-y-2">
          {GOOD_PHOTO_GUIDELINES.map((guideline, index) => (
            <li key={index} className="flex items-start">
              <CheckIcon className="w-4 h-4 mr-2 text-indigo-500 flex-shrink-0 mt-0.5" />
              <span>{guideline}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6">
        <label className="flex items-center text-sm text-slate-600">
          <input 
            type="checkbox" 
            checked={consentGiven}
            onChange={(e) => {
                setConsentGiven(e.target.checked);
                if (error === "이미지 활용에 동의해주세요.") setError(null);
            }}
            className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
          />
          <span className="ml-2">
            AI 분석을 위해 이미지를 사용하는데 동의합니다. 이미지는 분석 후 즉시 삭제됩니다.
          </span>
        </label>
        {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
      </div>
    </div>
  );
};

export default ImageUploader;
