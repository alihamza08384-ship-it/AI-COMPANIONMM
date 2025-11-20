import { ImageStyle, AspectRatio } from './types';

export const IMAGE_STYLES: ImageStyle[] = [
  {
    id: 'cinematic',
    name: 'Cinematic Movie',
    promptModifier: 'cinematic film still, movie scene, 8k resolution, imax quality, dramatic lighting, storytelling composition, color graded, hyper-realistic, anamorphic lens blur, ultra hdr, shot on 70mm film, detailed background, masterpiece',
    thumbnail: 'https://image.pollinations.ai/prompt/cinematic%20movie%20scene%20dramatic%20lighting%20action%20shot?width=256&height=192&nologo=true&seed=107'
  },
  {
    id: 'realistic',
    name: 'Photorealistic',
    promptModifier: 'hyper-realistic, 8k resolution, ultra hdr, cinematography lighting, detailed texture, photo-realism, shot on 35mm lens',
    thumbnail: 'https://image.pollinations.ai/prompt/hyper-realistic%20cinematic%20portrait%20photography%208k?width=256&height=192&nologo=true&seed=101'
  },
  {
    id: 'anime',
    name: 'Anime Vivid',
    promptModifier: 'anime style, studio ghibli inspired, makoto shinkai style, vibrant colors, highly detailed, 4k, beautiful composition',
    thumbnail: 'https://image.pollinations.ai/prompt/anime%20style%20vibrant%20beautiful%20scenery%20studio%20ghibli?width=256&height=192&nologo=true&seed=102'
  },
  {
    id: 'cartoon',
    name: '3D Cartoon',
    promptModifier: 'pixar style, disney style, 3d render, octane render, cute, expressive, soft lighting, high fidelity',
    thumbnail: 'https://image.pollinations.ai/prompt/cute%203d%20pixar%20style%20character%20render%20colorful?width=256&height=192&nologo=true&seed=103'
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    promptModifier: 'cyberpunk, neon lights, futuristic city, synthwave, high contrast, sci-fi, detailed technology',
    thumbnail: 'https://image.pollinations.ai/prompt/cyberpunk%20city%20neon%20lights%20futuristic%20scifi?width=256&height=192&nologo=true&seed=104'
  },
  {
    id: 'oil',
    name: 'Oil Painting',
    promptModifier: 'oil painting, impressionism, visible brushstrokes, artistic, claude monet style, masterpiece, textured',
    thumbnail: 'https://image.pollinations.ai/prompt/oil%20painting%20impressionist%20artistic%20masterpiece?width=256&height=192&nologo=true&seed=105'
  },
  {
    id: 'none',
    name: 'No Style',
    promptModifier: 'high quality, detailed',
    thumbnail: 'https://image.pollinations.ai/prompt/abstract%20artistic%20imagination%20colorful%20creative?width=256&height=192&nologo=true&seed=106'
  }
];

export const ASPECT_RATIOS: { value: AspectRatio; label: string; icon: string; subLabel: string }[] = [
  { value: '16:9', label: 'YouTube', subLabel: 'Thumbnail / Video', icon: '▶️' },
  { value: '9:16', label: 'TikTok / Reels', subLabel: 'Vertical Story', icon: '📱' },
  { value: '1:1', label: 'Instagram', subLabel: 'Square Post', icon: '📸' },
  { value: '4:3', label: 'Facebook', subLabel: 'Standard Post', icon: '📘' },
  { value: '3:4', label: 'Portrait', subLabel: 'Tall Post', icon: '🖼️' },
];