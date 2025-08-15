import { FC, useEffect, useRef, useState } from 'react';
import ReactPlayer from 'react-player';

import s from './video.module.scss';

type VideoPlayerProps = {
  url: string;
  lessonId: number;
  onEnded: () => void;
  storageKey?: string;
  onDuration?: (seconds: number) => void;
};

export const VideoPlayer: FC<VideoPlayerProps> = ({
  url,
  lessonId,
  onEnded,
  storageKey,
  onDuration
}) => {
  const playerRef = useRef<ReactPlayer>(null);
  const [playedSeconds, setPlayedSeconds] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const lastSaveTimestampRef = useRef<number>(0);
  const timeKey = storageKey ?? `lesson_${lessonId}_time`;

  useEffect(() => {
    const savedTime = localStorage.getItem(timeKey);
    if (savedTime) {
      setPlayedSeconds(parseFloat(savedTime));
    }
  }, [lessonId, timeKey]);

  useEffect(() => {
    if (isReady && playerRef.current && playedSeconds > 0) {
      playerRef.current.seekTo(playedSeconds, 'seconds');
    }
  }, [isReady, playedSeconds]);

  const handleReady = () => {
    setIsReady(true);
  };

  const handlePause = () => {
    if (playerRef.current) {
      const currentTime = playerRef.current.getCurrentTime();
      localStorage.setItem(timeKey, currentTime.toString());
    }
  };

  const handleProgress = (state: { playedSeconds: number }) => {
    const now = Date.now();
    if (state.playedSeconds > 0 && now - lastSaveTimestampRef.current > 3000) {
      localStorage.setItem(timeKey, state.playedSeconds.toString());
      lastSaveTimestampRef.current = now;
    }
  };

  const handleSeek = (seconds: number) => {
    if (seconds >= 0) {
      localStorage.setItem(timeKey, seconds.toString());
    }
  };

  const handleEnded = () => {
    localStorage.removeItem(timeKey);
    onEnded();
  };

  const handleDuration = (seconds: number) => {
    if (onDuration) onDuration(seconds);
  };

  return (
    <div className={s.wrapper}>
      <ReactPlayer
        ref={playerRef}
        className={s.reactPlayer}
        style={{ borderRadius: 20 }}
        url={url}
        controls
        width="100%"
        height="100%"
        onReady={handleReady}
        onPause={handlePause}
        onProgress={handleProgress}
        onSeek={handleSeek}
        onDuration={handleDuration}
        onEnded={handleEnded}
      />
    </div>
  );
};
