
import { type FC, useEffect, useRef } from 'react';

interface AudioControllerProps {
  audioUrl: string;
  volume: number; // Changed from isMuted to volume (0.0 to 1.0)
}

const getYoutubeVideoId = (url: string): string | null => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'www.youtube.com' || urlObj.hostname === 'youtube.com') {
            return urlObj.searchParams.get('v');
        }
        if (urlObj.hostname === 'youtu.be') {
            return urlObj.pathname.slice(1);
        }
    } catch (e) {
        // Not a valid URL, could be a direct audio link
    }
    return null;
}

const AudioController: FC<AudioControllerProps> = ({ audioUrl, volume }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playerRef = useRef<any>(null);
  const isYoutube = getYoutubeVideoId(audioUrl);

  // Load Youtube IFrame API
  useEffect(() => {
    if (isYoutube && !(window as any).YT) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      (window as any).onYouTubeIframeAPIReady = () => {
        playerRef.current = new (window as any).YT.Player('youtube-player', {
          height: '1',
          width: '1',
          videoId: isYoutube,
          playerVars: {
            autoplay: 1,
            loop: 1,
            playlist: isYoutube,
            controls: 0,
          },
          events: {
            'onReady': onPlayerReady,
          }
        });
      };
    } else if (playerRef.current) {
        playerRef.current.loadVideoById(isYoutube);
    }

    function onPlayerReady(event: any) {
        event.target.setVolume(volume * 100);
        event.target.playVideo();
    }
    
    return () => {
      if ((window as any).onYouTubeIframeAPIReady) {
        (window as any).onYouTubeIframeAPIReady = null;
      }
    }
  }, [isYoutube]);

  // Handle direct audio
  useEffect(() => {
    if (!isYoutube && audioRef.current) {
      if (audioUrl) {
        audioRef.current.src = audioUrl;
        audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      } else {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    }
  }, [audioUrl, isYoutube]);

  // Control volume for both types
  useEffect(() => {
    if (audioRef.current && !isYoutube) {
      audioRef.current.volume = volume;
    }
    if (playerRef.current && playerRef.current.setVolume) {
      playerRef.current.setVolume(volume * 100);
    }
  }, [volume, isYoutube]);

  return (
    <div className="absolute -left-[9999px] -top-[9999px]">
      <div id="youtube-player"></div>
      <audio ref={audioRef} loop />
    </div>
  );
};

export default AudioController;
