
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { GeneratorControls } from './components/GeneratorControls';
import { ImageDisplay } from './components/ImageDisplay';
import { GenerationConfig, GeneratedImage } from './types';
import { IMAGE_STYLES } from './constants';
import { generateImageWithGemini, generateVideoWithGemini, editImageWithGemini } from './services/geminiService';
import { History, Video, Wand2 } from 'lucide-react';

const App: React.FC = () => {
  const [config, setConfig] = useState<GenerationConfig>({
    prompt: '',
    negativePrompt: '',
    styleId: 'cinematic', // Default to cinematic for powerful feel
    aspectRatio: '1:1',
    mediaType: 'image',
  });

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleGenerate = async () => {
    if (!config.prompt) return;

    setIsGenerating(true);
    setError(null);

    try {
      let outputUrl = '';

      if (config.mediaType === 'video') {
         const selectedStyle = IMAGE_STYLES.find(s => s.id === config.styleId);
         const modifier = selectedStyle ? selectedStyle.promptModifier : '';
         outputUrl = await generateVideoWithGemini(
            `${modifier} ${config.prompt}`.trim(),
            config.aspectRatio
         );
      } else if (config.mediaType === 'edit') {
         if (!uploadedImage) throw new Error("Please upload an image to edit.");
         outputUrl = await editImageWithGemini(
             uploadedImage,
             config.prompt
         );
      } else {
         // Image Mode
         const selectedStyle = IMAGE_STYLES.find(s => s.id === config.styleId);
         const modifier = selectedStyle ? selectedStyle.promptModifier : '';
         outputUrl = await generateImageWithGemini(
            `${modifier} ${config.prompt}`.trim(), 
            config.negativePrompt, 
            config.aspectRatio
         );
      }

      const newMedia: GeneratedImage = {
        id: crypto.randomUUID(),
        url: outputUrl,
        prompt: config.prompt, // Store original prompt for display
        negativePrompt: config.negativePrompt,
        style: config.mediaType === 'edit' ? 'Magic Edit' : (IMAGE_STYLES.find(s => s.id === config.styleId)?.name || 'Custom'),
        aspectRatio: config.aspectRatio,
        timestamp: Date.now(),
        mediaType: config.mediaType === 'edit' ? 'image' : config.mediaType, // Treated as image for display
      };

      setCurrentImage(newMedia);
      setHistory(prev => [newMedia, ...prev]);
    } catch (err: any) {
      setError(err.message || "Something went wrong generating the content.");
    } finally {
      setIsGenerating(false);
    }
  };

  const restoreImage = (img: GeneratedImage) => {
      setCurrentImage(img);
      setConfig(prev => ({
          ...prev,
          prompt: img.prompt,
          negativePrompt: img.negativePrompt || '',
          aspectRatio: img.aspectRatio,
          mediaType: img.mediaType === 'edit' ? 'image' : img.mediaType as any,
      }));
      setShowHistory(false);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-purple-500/30 selection:text-purple-200 overflow-hidden flex flex-col">
      <Header />
      
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* Sidebar / Controls */}
        <div className="w-full lg:w-[400px] flex-shrink-0 z-20 shadow-2xl lg:h-[calc(100vh-73px)] overflow-hidden">
             <GeneratorControls
                config={config}
                onConfigChange={setConfig}
                isGenerating={isGenerating}
                onGenerate={handleGenerate}
                uploadedImage={uploadedImage}
                onImageUpload={setUploadedImage}
             />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black overflow-y-auto lg:overflow-hidden">
            
            {/* History Toggle (Mobile/Desktop overlay) */}
            <button 
                onClick={() => setShowHistory(!showHistory)}
                className="absolute top-4 right-4 z-30 p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                title="View History"
            >
                <History className="w-5 h-5" />
            </button>

            {/* Error Toast */}
            {error && (
                <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md p-4 bg-red-500/10 border border-red-500/50 rounded-xl backdrop-blur-md text-red-200 text-sm text-center animate-in fade-in slide-in-from-top-4 shadow-xl">
                    <div className="flex flex-col gap-2">
                        <span>{error}</span>
                        {error.includes("API Key") && (window as any).aistudio && (
                             <button 
                                onClick={() => (window as any).aistudio.openSelectKey()}
                                className="px-4 py-1 bg-red-500/20 hover:bg-red-500/30 rounded-md text-xs font-bold uppercase tracking-wider transition-colors w-fit mx-auto border border-red-500/30"
                             >
                                Select Key
                             </button>
                        )}
                    </div>
                    <button 
                        onClick={() => setError(null)} 
                        className="absolute top-2 right-2 text-red-300 hover:text-white"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Image Display */}
            <div className="h-full w-full overflow-y-auto lg:overflow-hidden">
                <ImageDisplay currentImage={currentImage} isGenerating={isGenerating} />
            </div>

            {/* History Sidebar (Sliding Overlay) */}
            <div className={`absolute top-0 right-0 h-full w-80 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 transform transition-transform duration-300 z-40 ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                    <h3 className="font-bold text-gray-200">History</h3>
                    <button onClick={() => setShowHistory(false)} className="text-gray-500 hover:text-white">Close</button>
                </div>
                <div className="p-4 grid grid-cols-1 gap-4 overflow-y-auto h-[calc(100%-60px)]">
                    {history.length === 0 && (
                        <div className="text-center text-gray-500 mt-10 text-sm">No creations yet.</div>
                    )}
                    {history.map(img => (
                        <button 
                            key={img.id} 
                            onClick={() => restoreImage(img)}
                            className="group relative aspect-square rounded-lg overflow-hidden border border-white/10 hover:border-purple-500 transition-all"
                        >
                            {img.mediaType === 'video' ? (
                                <div className="w-full h-full bg-gray-800 flex items-center justify-center relative">
                                    <video src={img.url} className="w-full h-full object-cover opacity-50" />
                                    <Video className="w-8 h-8 text-white absolute z-10" />
                                </div>
                            ) : (
                                <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
                            )}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                <p className="text-xs text-white line-clamp-2 text-left">{img.prompt}</p>
                                <span className="text-[10px] text-gray-400 mt-1 uppercase">
                                    {img.mediaType === 'edit' ? 'Magic Edit' : img.mediaType}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
