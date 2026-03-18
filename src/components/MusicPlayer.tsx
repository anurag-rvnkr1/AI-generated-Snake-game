import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const tracks = [
  {
    id: 1,
    title: "DATA_CORRUPTION.WAV",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "MEMORY_LEAK.MP3",
    artist: "SYSTEM_ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "OVERRIDE_SEQUENCE",
    artist: "GHOST_IN_MACHINE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio playback failed", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    skipForward();
  };

  const currentTrack = tracks[currentTrackIndex];

  return (
    <div className="bg-black/80 border-2 border-cyan-500 p-6 shadow-[4px_4px_0px_rgba(255,0,255,0.8)] w-full max-w-md mx-auto flex flex-col gap-6 relative overflow-hidden">
      {/* Glitch overlay */}
      <div className="absolute inset-0 bg-cyan-500/5 mix-blend-overlay pointer-events-none"></div>
      
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={handleEnded}
      />
      
      <div className="flex flex-col gap-2 border-b-2 border-fuchsia-500/50 pb-4">
        <h3 className="text-cyan-400 font-bold text-3xl tracking-widest uppercase glitch-text" data-text={currentTrack.title}>{currentTrack.title}</h3>
        <p className="text-fuchsia-500 text-xl font-mono uppercase tracking-widest">AUTHOR: {currentTrack.artist}</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button onClick={skipBack} className="text-cyan-500 hover:text-fuchsia-500 hover:scale-110 transition-all">
            <SkipBack size={32} />
          </button>
          <button onClick={togglePlay} className="bg-transparent border-2 border-fuchsia-500 text-fuchsia-500 p-4 hover:bg-fuchsia-500 hover:text-black transition-all shadow-[2px_2px_0px_rgba(0,243,255,0.8)]">
            {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </button>
          <button onClick={skipForward} className="text-cyan-500 hover:text-fuchsia-500 hover:scale-110 transition-all">
            <SkipForward size={32} />
          </button>
        </div>

        <div className="flex items-center gap-2 bg-black p-2 border border-cyan-500">
           <button onClick={() => setIsMuted(!isMuted)} className="text-fuchsia-500 hover:text-cyan-400 transition-colors">
             {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
           </button>
           <input 
             type="range" 
             min="0" 
             max="1" 
             step="0.01" 
             value={isMuted ? 0 : volume} 
             onChange={(e) => {
               setVolume(parseFloat(e.target.value));
               if (isMuted) setIsMuted(false);
             }}
             className="w-20 h-2 bg-cyan-900 appearance-none cursor-pointer accent-fuchsia-500"
           />
        </div>
      </div>
    </div>
  );
}
