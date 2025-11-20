import React, { useRef, useEffect } from 'react';
import { Download, Maximize2, Share2, FileText, Video } from 'lucide-react';
import { GeneratedImage } from '../types';
import { jsPDF } from 'jspdf';

interface ImageDisplayProps {
  currentImage: GeneratedImage | null;
  isGenerating: boolean;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ currentImage, isGenerating }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (currentImage?.mediaType === 'video' && videoRef.current) {
        videoRef.current.load();
    }
  }, [currentImage]);

  const handleDownload = () => {
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage.url;
    
    if (currentImage.mediaType === 'video') {
        link.download = `lumina-motion-${currentImage.id}.mp4`;
    } else {
        link.download = `lumina-${currentImage.id}.jpg`;
    }
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    if (!currentImage || currentImage.mediaType === 'video') return;

    try {
      // Create a new PDF document
      // We use the image aspect ratio to determine orientation
      const img = new Image();
      img.src = currentImage.url;
      
      img.onload = () => {
        const isLandscape = img.width > img.height;
        const doc = new jsPDF({
          orientation: isLandscape ? 'l' : 'p',
          unit: 'mm',
          format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 10;

        // Calculate dimensions to fit within margins while maintaining aspect ratio
        const maxContentWidth = pageWidth - (margin * 2);
        const maxContentHeight = pageHeight - (margin * 2);
        
        const imgRatio = img.width / img.height;
        
        let finalWidth = maxContentWidth;
        let finalHeight = maxContentWidth / imgRatio;

        if (finalHeight > maxContentHeight) {
            finalHeight = maxContentHeight;
            finalWidth = maxContentHeight * imgRatio;
        }

        const x = (pageWidth - finalWidth) / 2;
        const y = (pageHeight - finalHeight) / 2;

        doc.addImage(currentImage.url, 'JPEG', x, y, finalWidth, finalHeight);
        doc.text(`Prompt: ${currentImage.prompt.substring(0, 50)}...`, margin, pageHeight - 5);
        doc.save(`lumina-${currentImage.id}.pdf`);
      };
    } catch (error) {
      console.error("Failed to generate PDF", error);
    }
  };

  if (isGenerating) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center min-h-[500px] p-8">
        <div className="relative w-32 h-32 mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-t-4 border-purple-500 animate-spin" />
          <div className="absolute inset-4 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 blur-xl animate-pulse" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-2 animate-pulse">Creating Masterpiece</h3>
        <p className="text-gray-400 max-w-md text-center">
          The AI is synthesizing pixels. {currentImage?.mediaType === 'video' ? 'Video generation takes a bit longer (approx 1-2 minutes).' : 'This usually takes about 5-10 seconds.'}
        </p>
      </div>
    );
  }

  if (!currentImage) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center min-h-[500px] p-8 opacity-50">
        <div className="w-24 h-24 bg-white/5 rounded-2xl flex items-center justify-center mb-6 rotate-12">
          <Maximize2 className="w-10 h-10 text-gray-500" />
        </div>
        <h3 className="text-xl font-medium text-gray-300 mb-2">Ready to Create</h3>
        <p className="text-gray-500 text-center max-w-sm">
          Select "Image" or "Motion" mode, adjust your settings, and let your imagination flow.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 lg:p-12 animate-in fade-in duration-700">
      <div className="relative group w-full max-w-4xl mx-auto">
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000" />
        <div className="relative rounded-xl overflow-hidden shadow-2xl bg-black flex items-center justify-center bg-grid-white/5">
          
          {currentImage.mediaType === 'video' ? (
            <video
                ref={videoRef}
                src={currentImage.url}
                controls
                autoPlay
                loop
                className="w-full h-auto max-h-[75vh] mx-auto"
            />
          ) : (
            <img
                src={currentImage.url}
                alt={currentImage.prompt}
                className="w-full h-auto max-h-[75vh] object-contain mx-auto"
            />
          )}
          
          {/* Overlay Controls */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-between p-6 pointer-events-none">
            <div className="text-white/90 max-w-[70%] pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-[10px] font-bold uppercase text-purple-300 tracking-wider">
                        {currentImage.mediaType}
                    </span>
                    <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                        {currentImage.style} • {currentImage.aspectRatio}
                    </span>
                </div>
                <p className="text-sm line-clamp-2 font-medium">{currentImage.prompt}</p>
            </div>
            <div className="flex gap-3 pointer-events-auto">
                {currentImage.mediaType === 'image' && (
                    <button 
                    onClick={handleDownloadPDF}
                    className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors border border-white/10 group/pdf"
                    title="Download as PDF"
                    >
                    <FileText className="w-5 h-5 group-hover/pdf:text-purple-300" />
                    </button>
                )}
                <button 
                  onClick={handleDownload}
                  className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors border border-white/10"
                  title={`Download ${currentImage.mediaType === 'video' ? 'Video (MP4)' : 'Image (JPG)'}`}
                >
                  <Download className="w-5 h-5" />
                </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile visible controls */}
      <div className="flex lg:hidden w-full max-w-4xl mt-4 gap-3 justify-end">
        {currentImage.mediaType === 'image' && (
            <button 
                onClick={handleDownloadPDF}
                className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 border border-white/10 rounded-lg text-white font-medium flex items-center justify-center gap-2"
            >
                <FileText className="w-4 h-4" /> PDF
            </button>
        )}
         <button 
            onClick={handleDownload}
            className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-medium flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> {currentImage.mediaType === 'video' ? 'MP4' : 'JPG'}
          </button>
      </div>
    </div>
  );
};