
import React, { useState } from 'react';
import type { ImageFile, StyleAnalysis, Theme } from '../types';
import { THEMES } from '../constants';
import Spinner from './Spinner';

interface ResultDisplayProps {
  imageFile: ImageFile;
  analysis: StyleAnalysis | null;
  virtualTryOnImage: string | null;
  isLoadingAnalysis: boolean;
  isLoadingVirtualTryOn: boolean;
  error: string | null;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
  onVirtualTryOn: (description: string) => void;
}

const ResultCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
  <div className={`bg-white p-6 rounded-xl shadow-md border border-slate-100 ${className}`}>
    <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
    {children}
  </div>
);

const ResultDisplay: React.FC<ResultDisplayProps> = ({
  imageFile,
  analysis,
  virtualTryOnImage,
  isLoadingAnalysis,
  isLoadingVirtualTryOn,
  error,
  currentTheme,
  onThemeChange,
  onReset,
  onVirtualTryOn,
}) => {
  const [customOutfit, setCustomOutfit] = useState('');

  const handleTryOnAndSetCustom = (description: string) => {
    const cleanedDescription = description.replace(/^- /, '');
    setCustomOutfit(cleanedDescription);
    onVirtualTryOn(cleanedDescription);
  };
  
  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Column: Images */}
        <div className="space-y-8 sticky top-8">
          <ResultCard title="업로드된 사진">
            <img src={imageFile.dataUrl} alt="User upload" className="rounded-lg w-full object-contain" />
          </ResultCard>
          <ResultCard title="AI 가상 피팅">
            {isLoadingVirtualTryOn && <Spinner message="AI가 의상을 입혀보고 있어요..." />}
            {!isLoadingVirtualTryOn && virtualTryOnImage && <img src={virtualTryOnImage} alt="Virtual try-on" className="rounded-lg w-full object-contain" />}
            {!isLoadingVirtualTryOn && !virtualTryOnImage && <p className="text-slate-500 text-center py-4">의상 제안에서 '피팅해보기'를 클릭하거나, 직접 스타일을 수정하여 가상 피팅 이미지를 생성해보세요.</p>}
          </ResultCard>
        </div>

        {/* Right Column: Analysis & Controls */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
             <h3 className="text-xl font-bold text-slate-800 mb-4">스타일 테마 변경</h3>
            <div className="flex flex-wrap gap-2">
                {THEMES.map(theme => (
                    <button
                        key={theme}
                        onClick={() => onThemeChange(theme)}
                        disabled={isLoadingAnalysis || isLoadingVirtualTryOn}
                        className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ${
                            currentTheme === theme
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {theme}
                    </button>
                ))}
            </div>
          </div>

          {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg" role="alert">
            <p className="font-bold">오류 발생</p>
            <p>{error}</p>
          </div>}

          {isLoadingAnalysis && <Spinner message="AI 스타일리스트가 분석 중입니다..." size="lg" />}

          {!isLoadingAnalysis && analysis && (
            <>
              <ResultCard title="AI 분석 결과">
                <div className="space-y-3 text-slate-600">
                    <p><strong>피부 톤:</strong> {analysis.skinTone}</p>
                    <p><strong>체형:</strong> {analysis.bodyShape}</p>
                    <p><strong>현재 스타일:</strong> {analysis.currentStyle}</p>
                </div>
              </ResultCard>

              <ResultCard title="의상 스타일 제안">
                 <ul className="space-y-3 text-slate-600">
                   {analysis.clothingRecommendations.map((rec, i) => (
                    <li key={i} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-2 rounded-md hover:bg-slate-50">
                        <span className="flex-1">{rec.replace(/^- /, '')}</span>
                        <button 
                            onClick={() => handleTryOnAndSetCustom(rec)}
                            disabled={isLoadingVirtualTryOn}
                            className="bg-indigo-100 text-indigo-700 text-sm font-bold py-1.5 px-3 rounded-full hover:bg-indigo-200 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                        >
                            피팅해보기
                        </button>
                    </li>
                   ))}
                 </ul>
              </ResultCard>

               <ResultCard title="스타일 직접 수정하기">
                <div className="flex flex-col gap-4">
                  <textarea
                    value={customOutfit}
                    onChange={(e) => setCustomOutfit(e.target.value)}
                    rows={4}
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    placeholder="의상 설명을 수정하거나 새로 입력해보세요. (예: 빨간색 미니 드레스와 검은색 하이힐)"
                  />
                  <button 
                    onClick={() => onVirtualTryOn(customOutfit)}
                    disabled={isLoadingVirtualTryOn || !customOutfit.trim()}
                    className="w-full bg-slate-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-slate-800 transition-colors duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed"
                  >
                    {isLoadingVirtualTryOn ? '생성 중...' : '나만의 스타일 생성하기'}
                  </button>
                </div>
              </ResultCard>

              <ResultCard title="헤어스타일 제안">
                 <ul className="list-disc list-inside space-y-2 text-slate-600">
                   {analysis.hairstyleRecommendations.map((rec, i) => <li key={i}>{rec.replace(/^- /, '')}</li>)}
                 </ul>
              </ResultCard>
            </>
          )}

          <button
            onClick={onReset}
            className="w-full bg-slate-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-slate-800 transition-colors duration-200 disabled:opacity-50"
            disabled={isLoadingAnalysis || isLoadingVirtualTryOn}
          >
            다른 사진으로 분석하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultDisplay;
