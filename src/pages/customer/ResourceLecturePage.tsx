import { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common';
import Player from '@vimeo/player';

const ResourceLecturePage = () => {
  const [searchParams] = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const vimeoId = atob(searchParams.get("v") as string);

  const handleError = useCallback((error: unknown) => {
    setIsLoading(false);
    setHasError(true);
    console.error('Error loading video:', error);
  }, []);

  const handleLoaded = useCallback(() => {
    setIsLoading(false);
    console.log('Video loaded successfully');
  }, []);

  useEffect(() => {
    let timeoutId: number;

    const initializePlayer = async () => {
      if (!containerRef.current || !vimeoId) return;

      if (playerRef.current) {
        playerRef.current.destroy();
      }

      try {
        playerRef.current = new Player(containerRef.current, {
          id: +vimeoId,
          responsive: true,
          controls: true,
        });

        playerRef.current.on("error", handleError);
        playerRef.current.on("loaded", handleLoaded);

        // Timeout fallback
        timeoutId = window.setTimeout(() => {
          setIsLoading(false);
        }, 10000);
      } catch (error) {
        handleError(error);
      }
    };

    initializePlayer();

    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (error) {
          console.error('Error destroying player:', error);
        }
        playerRef.current = null;
      }
    };
  }, [vimeoId, handleError, handleLoaded]);

  if (hasError) {
    return (
      <EmptyState
        type="error"
        title="Video failed to load"
        description="There was an error loading the video. Please try again later."
      />
    );
  }

  return (
    <div className="w-ful mt-20">
      <div className=' border-r-2 max-w-[1000px] p-6'>

     
      <div
        className="relative max-w-[1000px] w-full bg-black rounded-lg overflow-hidden shadow-lg"
        style={{ aspectRatio: '16/9' }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <div
          ref={containerRef}
          className="absolute inset-0"
        />
      </div>
       </div>
    </div>
  );
};

export default ResourceLecturePage;