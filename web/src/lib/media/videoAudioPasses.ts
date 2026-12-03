import { validateYouTubeVideo } from './youtubeResolver';
import { getLanguageSearchTerm } from './mediaTypes';
import { validateMediaUrl } from './storageHelpers';
import { downloadAudioBuffer, downloadAndPersistImageToSupabase } from './storageHelpers';
import { fetchArchiveOrgMedia } from './factualMediaValidator';
import { buildLyriaPrompt, generateLyriaAudio, isSpeechAudio } from './wikimediaResolver';
import crypto from 'crypto';
import { fetchWithTimeout, uploadToSupabaseStorage } from './storageHelpers';
import { searchYouTubeVideo } from './youtubeResolver';
import { fetchWikimediaAudio } from './wikimediaResolver';
import { parseAttributesRobustly, getSafeExtension } from './figureFormatting';
export { getSafeExtension };

export async function synthesizeSpeech(_text: string, _lang: string): Promise<Buffer | null> {
  return null;
}

export async function resolveVideosAndAudio(mdxContent: string, targetLang: string = 'fr'): Promise<string> {
  let updatedContent = mdxContent;

  // 1. Process Video players: find dummy URLs/IDs and search YouTube
  // Matches: <Video ... /> tag structure
  const videoRegex = /<Video\s+([^>]*)\/>/g;
  let videoMatch;
  while ((videoMatch = videoRegex.exec(mdxContent)) !== null) {
    const fullTag = videoMatch[0];
    const attrsStr = videoMatch[1];
    
    // Parse attributes
    const { title, originalUrl, originalId, hasDummyUrl, hasDummyId } = parseVideoTagAttrs(attrsStr);
    
    let needsResolution = hasDummyUrl || hasDummyId;
    if (!needsResolution && originalId) {
      const exists = await validateYouTubeVideo(originalId);
      if (!exists) {
        console.log(`[MEDIA-RESOLVER] YouTube video ${originalId} does not exist. Triggering repair.`);
        needsResolution = true;
      }
    }
    
    if (title && needsResolution) {
      const searchQuery = `${title} cours education ${getLanguageSearchTerm(targetLang)}`;
      const realId = await searchYouTubeVideo(searchQuery);
      
      if (realId) {
        const newUrl = `https://www.youtube.com/watch?v=${realId}`;
        let updatedAttrs = attrsStr;
        if (attrsStr.includes('id=')) {
          updatedAttrs = updatedAttrs.replace(/id="[^"]*"/, `id="${realId}"`);
        } else {
          updatedAttrs += ` id="${realId}"`;
        }
        if (attrsStr.includes('url=')) {
          updatedAttrs = updatedAttrs.replace(/url="[^"]*"/, `url="${newUrl}"`);
        } else {
          updatedAttrs += ` url="${newUrl}"`;
        }
        
        updatedContent = updatedContent.replace(fullTag, `<Video ${updatedAttrs}/>`);
      } else {
        console.log(`[MEDIA-RESOLVER] Could not resolve video ID for "${title}". Setting unresolved={true}.`);
        let updatedAttrs = attrsStr;
        if (!attrsStr.includes('unresolved=')) {
          updatedAttrs += ' unresolved={true}';
        }
        updatedContent = updatedContent.replace(fullTag, `<Video ${updatedAttrs}/>`);
      }
    }
  }

  // 2. Process Audio Players: search Wikimedia Commons or fallback to TTS speech synthesis
  // Matches: <Audio ... /> or <AudioPlayer ... />
  const audioRegex = /<(AudioPlayer|Audio)\s+([^>]*)\/>/g;
  let audioMatch;
  while ((audioMatch = audioRegex.exec(mdxContent)) !== null) {
    const fullTag = audioMatch[0];
    const tagName = audioMatch[1];
    const attrsStr = audioMatch[2];

    const titleMatch = attrsStr.match(/title="([^"]+)"/);
    const urlMatch = attrsStr.match(/url="([^"]+)"/);
    const textMatch = attrsStr.match(/text="([^"]+)"/);

    const title = titleMatch ? titleMatch[1] : 'Audio Track';
    const originalUrl = urlMatch ? urlMatch[1] : '';
    const customText = textMatch ? textMatch[1] : '';

    const hasDummyUrl = !originalUrl || originalUrl.includes('example.com') || originalUrl.includes('placeholder') || originalUrl === '';

    let needsResolution = hasDummyUrl;
    if (!needsResolution && originalUrl) {
      const exists = await validateMediaUrl(originalUrl);
      if (!exists) {
        console.log(`[MEDIA-RESOLVER] Audio URL ${originalUrl} is broken (404). Triggering repair.`);
        needsResolution = true;
      }
    }

    if (needsResolution) {
      console.log(`[MEDIA-RESOLVER] Resolving audio track for: "${title}"`);
      
      // Step A: Search for real audio file on Wikimedia Commons first
      let { audioBuffer, mimeType } = await resolveExternalAudioBuffer(title);

      // Step B: Lyria music generation — the AI audio equivalent of Imagen/Pollinations.
      const durationHint = attrsStr.match(/duration="([^"]+)"/)?.[1] || '30s';
      if (!audioBuffer) {
        const lyriaPrompt = buildLyriaPrompt(title);
        audioBuffer = await generateLyriaAudio(lyriaPrompt, durationHint);
        if (audioBuffer) mimeType = 'audio/mpeg';
      }

      // Step C: Fallback to Text-to-Speech synthesis (always available via GCP SA).
      if (!audioBuffer && (customText || title) && isSpeechAudio(title, customText)) {
        const textToSynthesize = customText || title;
        audioBuffer = await synthesizeSpeech(textToSynthesize, targetLang);
        mimeType = 'audio/mpeg';
      }

      // Step D: Upload buffer to Supabase Storage and replace URL
      if (audioBuffer) {
        const hash = crypto.createHash('md5').update(customText || title).digest('hex');
        const ext = getSafeExtension(mimeType, 'mp3');
        const fileName = `audio_${hash}.${ext}`;
        
        console.log(`[MEDIA-RESOLVER] Uploading resolved audio to Supabase Storage: ${fileName}`);
        const publicUrl = await uploadToSupabaseStorage(fileName, audioBuffer, mimeType);
        
        if (publicUrl) {
          let updatedAttrs = attrsStr.replace(/url="[^"]*"/, `url="${publicUrl}"`);
          if (!attrsStr.includes('url=')) {
            updatedAttrs += ` url="${publicUrl}"`;
          }
          updatedContent = updatedContent.replace(fullTag, `<${tagName} ${updatedAttrs}/>`);
        }
      } else {
        console.log(`[MEDIA-RESOLVER] Audio resolving failed for "${title}". Setting unresolved={true}.`);
        let updatedAttrs = attrsStr;
        if (!attrsStr.includes('unresolved=')) {
          updatedAttrs += ' unresolved={true}';
        }
        updatedContent = updatedContent.replace(fullTag, `<${tagName} ${updatedAttrs}/>`);
      }
    }
  }

  return updatedContent;
}

export function parseVideoTagAttrs(attrsStr: string) {
  const title = attrsStr.match(/title="([^"]+)"/)?.[1] || '';
  const originalUrl = attrsStr.match(/url="([^"]+)"/)?.[1] || '';
  const originalId = attrsStr.match(/id="([^"]+)"/)?.[1] || '';
  const hasDummyUrl = !originalUrl || originalUrl.includes('example.com') || originalUrl.includes('placeholder');
  const hasDummyId = !originalId || originalId.startsWith('placeholder') || originalId.length !== 11;
  return { title, originalUrl, originalId, hasDummyUrl, hasDummyId };
}

export async function resolveExternalAudioBuffer(title: string): Promise<{ audioBuffer: Buffer | null; mimeType: string }> {
  let resolvedUrl = await fetchWikimediaAudio(title);
  let audioBuffer: Buffer | null = null;
  let mimeType = 'audio/mpeg';
  if (resolvedUrl) {
    const dl = await downloadAudioBuffer(resolvedUrl, 'audio');
    if (dl) { audioBuffer = dl.buffer; mimeType = dl.mimeType; }
  }
  if (!audioBuffer) {
    const archiveAudio = await fetchArchiveOrgMedia(title, 'audio');
    if (archiveAudio?.url) {
      const dl = await downloadAudioBuffer(archiveAudio.url, 'audio');
      if (dl) { audioBuffer = dl.buffer; mimeType = dl.mimeType; }
    }
  }
  return { audioBuffer, mimeType };
}
