
import React, { useState, useCallback, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import { getStyleAnalysis, getVirtualTryOnImage } from './services/geminiService';
import type { ImageFile, StyleAnalysis, Theme } from './types';
import { AppState } from './types';
import { THEMES } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.Idle);
  const [imageFile, setImageFile] = useState<ImageFile | null>(null);
  const [analysis, setAnalysis] = useState<StyleAnalysis | null>(null);
  const [virtualTryOnImage, setVirtualTryOnImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);
  const [isGeneratingTryOn, setIsGeneratingTryOn] = useState<boolean>(false);

  const resetState = useCallback(() => {
    setAppState(AppState.Idle);
    setImageFile(null);
    setAnalysis(null);
    setVirtualTryOnImage(null);
    setError(null);
    setCurrentTheme(THEMES[0]);
    setIsGeneratingTryOn(false);
  }, []);
  
  const handleImageUpload = (file: ImageFile) => {
    // A full reset is not needed here, just set the new image
    setImageFile(file);
    // Clear previous results for the new image
    setAnalysis(null);
    setVirtualTryOnImage(null);
    setError(null);
    setCurrentTheme(THEMES[0]);
  };

  const runAnalysis = useCallback(async (image: ImageFile, theme: Theme) => {
    if (!image) return;
    
    setAppState(AppState.Analyzing);
    setError(null);
    setAnalysis(null);
    setVirtualTryOnImage(null);

    try {
      const analysisResult = await getStyleAnalysis(image, theme);
      setAnalysis(analysisResult);
      setAppState(AppState.Success);
    } catch (e) {
      setError((e as Error).message);
      setAppState(AppState.Error);
    }
  }, []);

  const handleVirtualTryOn = useCallback(async (outfitDescription: string) => {
      if (!imageFile) return;

      setIsGeneratingTryOn(true);
      // Do not clear analysis results, just the old image and error
      setVirtualTryOnImage(null); 
      setError(null);

      try {
          const result = await getVirtualTryOnImage(imageFile, outfitDescription);
          setVirtualTryOnImage(result);
      } catch (e) {
          setError((e as Error).message);
      } finally {
          setIsGeneratingTryOn(false);
      }
  }, [imageFile]);

  useEffect(() => {
    if (imageFile) {
        runAnalysis(imageFile, currentTheme);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageFile, currentTheme]);

  const handleThemeChange = (theme: Theme) => {
      if (theme !== currentTheme && imageFile) {
          setCurrentTheme(theme);
      }
  };

  const isLoading = appState === AppState.Analyzing;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-700 to-indigo-600 text-center">
            AI Style Scout
          </h1>
        </div>
      </header>
      <main className="py-8 md:py-12">
        {!imageFile ? (
          <ImageUploader onImageUpload={handleImageUpload} disabled={isLoading} />
        ) : (
          <ResultDisplay
            imageFile={imageFile}
            analysis={analysis}
            virtualTryOnImage={virtualTryOnImage}
            isLoadingAnalysis={isLoading && !analysis}
            isLoadingVirtualTryOn={isGeneratingTryOn}
            error={error}
            currentTheme={currentTheme}
            onThemeChange={handleThemeChange}
            onReset={resetState}
            onVirtualTryOn={handleVirtualTryOn}
          />
        )}
      </main>
      <footer className="bg-white mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} AI Style Scout. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
