import React, { useRef } from 'react';
import { Wand2, Image as ImageIcon, Sparkles, Ban, CheckCircle2, Info, Video, Clapperboard, Upload, Eraser, ImagePlus, ScanEye } from 'lucide-react';
import { IMAGE_STYLES } from '../constants';
import { GenerationConfig, AspectRatio } from '../types';
import { AspectRatioSelector } from './AspectRatioSelector';
import { Tooltip } from './Tooltip';

interface GeneratorControlsProps {
  config: GenerationConfig;
  onConfigChange: (newConfig: GenerationConfig) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  uploadedImage: string | null;
  onImageUpload: (base64: string) => void;
}

export const GeneratorControls: React.FC<GeneratorControlsProps> = ({
  config,
  onConfigChange,
  isGenerating,
  onGenerate,
  uploadedImage,
  onImageUpload
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStyleSelect = (styleId: string) => {
    onConfigChange({ ...config, styleId });
  };

  const handleRatioSelect = (ratio: AspectRatio) => {
    onConfigChange({ ...config, aspectRatio: ratio });
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onConfigChange({ ...config, prompt: e.target.value });
  };

  const handleNegativePromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onConfigChange({ ...config, negativePrompt: e.target.value });
  };

  const toggleMediaType = (type: 'image' | 'video' | 'edit') => {
      onConfigChange({ ...config, mediaType: type });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const setEditMode = (mode: 'remove-bg' | 'enhance' | 'replace') => {
    if (mode === 'remove-bg') {
        onConfigChange({ ...config, prompt: "Remove the background and place the subject on a plain white background. Isolate subject." });
    } else if (mode === 'enhance') {
        onConfigChange({ ...config, prompt: "Enhance this image, make it 4k resolution, ultra-detailed, hyper-realistic, improve lighting and texture." });
    } else if (mode === 'replace') {
        onConfigChange({ ...config, prompt: "" }); // Clear prompt for user input
    }
  };

  return (
    <div className="w-full lg:w-1/3 flex flex-col gap-6 p-6 bg-gray-900/50 backdrop-blur-md border-r border-white/5 h-auto lg:min-h-[calc(100vh-80px)] overflow-y-auto">
      
      {/* Mode Switcher */}
      <div className="bg-black/40 p-1 rounded-xl flex relative border border-white/10">
        <button 
            onClick={() => toggleMediaType('image')}
            className={`flex-1 py-2 rounded-lg text-xs lg:text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 ${config.mediaType === 'image' ? 'bg-gray-800 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
        >
            <ImageIcon className="w-4 h-4" />
            Image
        </button>
        <button 
            onClick={() => toggleMediaType('video')}
            className={`flex-1 py-2 rounded-lg text-xs lg:text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 ${config.mediaType === 'video' ? 'bg-purple-900/50 text-purple-100 shadow-lg shadow-purple-900/20' : 'text-gray-400 hover:text-white'}`}
        >
            <Video className="w-4 h-4" />
            Motion
        </button>
        <button 
            onClick={() => toggleMediaType('edit')}
            className={`flex-1 py-2 rounded-lg text-xs lg:text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 ${config.mediaType === 'edit' ? 'bg-blue-900/50 text-blue-100 shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:text-white'}`}
        >
            <Wand2 className="w-4 h-4" />
            Edit
        </button>
      </div>

      {/* EDIT MODE SPECIFIC UI */}
      {config.mediaType === 'edit' && (
         <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
            {/* Upload Area */}
            <div className="space-y-2">
                 <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Upload className="w-4 h-4 text-blue-400" />
                    Upload Source Image
                 </label>
                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all ${uploadedImage ? 'border-blue-500/50 bg-blue-500/10' : 'border-gray-700 hover:border-gray-500 bg-black/20'}`}
                 >
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                    />
                    {uploadedImage ? (
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden">
                             <img src={uploadedImage} alt="Source" className="w-full h-full object-contain" />
                             <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                 <span className="text-white text-xs font-bold">Click to Change</span>
                             </div>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <ImagePlus className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                            <p className="text-sm text-gray-400">Click to upload image</p>
                        </div>
                    )}
                 </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-2">
                <button 
                    onClick={() => setEditMode('remove-bg')}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-colors"
                >
                    <Eraser className="w-5 h-5 text-pink-400" />
                    <span className="text-[10px] text-gray-300">Remove BG</span>
                </button>
                <button 
                    onClick={() => setEditMode('replace')}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-colors"
                >
                    <ImagePlus className="w-5 h-5 text-green-400" />
                    <span className="text-[10px] text-gray-300">Replace BG</span>
                </button>
                <button 
                    onClick={() => setEditMode('enhance')}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-colors"
                >
                    <ScanEye className="w-5 h-5 text-blue-400" />
                    <span className="text-[10px] text-gray-300">Enhance</span>
                </button>
            </div>
         </div>
      )}

      {/* Prompt Input */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
            <Wand2 className="w-4 h-4 text-purple-400" />
            <span>
                {config.mediaType === 'edit' ? 'Edit Instructions' : (config.mediaType === 'video' ? 'Describe your scene' : 'Enter your imagination')}
            </span>
          </label>
          <Tooltip content="Describe the desired outcome.">
            <Info className="w-4 h-4 text-gray-500 hover:text-gray-300 cursor-help" />
          </Tooltip>
        </div>
        <textarea
          value={config.prompt}
          onChange={handlePromptChange}
          placeholder={
              config.mediaType === 'edit' ? "Select a tool above or describe changes (e.g., 'Change background to a beach')" :
              config.mediaType === 'video' ? "A neon hologram of a cat..." : 
              "A futuristic city..."}
          className="w-full h-32 bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none transition-all text-sm leading-relaxed"
          maxLength={1000}
        />
      </div>

      {/* Negative Prompt Input (Image Mode Only) */}
      {config.mediaType === 'image' && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                <Ban className="w-4 h-4 text-red-400" />
                <span>Negative Prompt</span>
            </label>
            <Tooltip content="List elements you want to avoid.">
                <Info className="w-4 h-4 text-gray-500 hover:text-gray-300 cursor-help" />
            </Tooltip>
            </div>
            <input
            type="text"
            value={config.negativePrompt}
            onChange={handleNegativePromptChange}
            placeholder="Blurry, low quality, distorted, text..."
            className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder-gray-600 focus:ring-2 focus:ring-red-500/50 focus:border-transparent outline-none transition-all text-sm"
            />
        </div>
      )}

      {/* Styles Grid - Hide in Edit Mode */}
      {config.mediaType !== 'edit' && (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                {config.mediaType === 'video' ? <Clapperboard className="w-4 h-4 text-pink-400"/> : <ImageIcon className="w-4 h-4 text-pink-400" />}
                <span>{config.mediaType === 'video' ? 'Visual Style' : 'Choose Art Style'}</span>
            </label>
            <Tooltip content="Select a style to guide the aesthetic.">
                <Info className="w-4 h-4 text-gray-500 hover:text-gray-300 cursor-help" />
            </Tooltip>
            </div>
            <div className="grid grid-cols-2 gap-3">
            {IMAGE_STYLES.map((style) => (
                <button
                key={style.id}
                onClick={() => handleStyleSelect(style.id)}
                className={`group relative rounded-xl overflow-hidden aspect-[16/10] transition-all duration-300 ${
                    config.styleId === style.id
                    ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-gray-900 shadow-lg shadow-purple-500/20'
                    : 'hover:ring-2 hover:ring-white/20 hover:ring-offset-1 hover:ring-offset-gray-900 opacity-80 hover:opacity-100'
                }`}
                >
                <img 
                    src={style.thumbnail} 
                    alt={style.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                
                <div className="absolute bottom-0 left-0 w-full p-3 flex justify-between items-end">
                    <span className={`text-xs font-bold tracking-wide ${config.styleId === style.id ? 'text-white' : 'text-gray-300'}`}>
                        {style.name}
                    </span>
                    {config.styleId === style.id && (
                        <CheckCircle2 className="w-4 h-4 text-purple-400 bg-black/50 rounded-full" />
                    )}
                </div>
                </button>
            ))}
            </div>
        </div>
      )}

      {/* Aspect Ratio - Hide in Edit Mode */}
      {config.mediaType !== 'edit' && (
        <AspectRatioSelector
            selectedRatio={config.aspectRatio}
            onSelect={handleRatioSelect}
        />
      )}

      {/* Generate Button */}
      <button
        onClick={onGenerate}
        disabled={!config.prompt.trim() || isGenerating || (config.mediaType === 'edit' && !uploadedImage)}
        className={`mt-auto w-full py-4 rounded-xl font-bold text-white shadow-xl transition-all duration-300 relative overflow-hidden group ${
          !config.prompt.trim() || isGenerating || (config.mediaType === 'edit' && !uploadedImage)
            ? 'bg-gray-700 cursor-not-allowed opacity-50'
            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-[1.02] hover:shadow-purple-500/30'
        }`}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {config.mediaType === 'video' ? 'Creating Motion...' : 'Processing...'}
            </>
          ) : (
            <>
              {config.mediaType === 'video' ? <Video className="w-5 h-5" /> : 
               config.mediaType === 'edit' ? <Wand2 className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
              {config.mediaType === 'video' ? 'Generate Video' : 
               config.mediaType === 'edit' ? 'Apply Magic' : 'Generate Image'}
            </>
          )}
        </span>
        {!isGenerating && (
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        )}
      </button>
    </div>
  );
};