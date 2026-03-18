import React from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050508] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden font-mono scanlines">
      <div className="bg-noise"></div>
      {/* Background Neon Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/20 blur-[120px] pointer-events-none mix-blend-screen"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-fuchsia-500/20 blur-[120px] pointer-events-none mix-blend-screen"></div>
      
      <div className="z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Header / Title Area for Mobile, Left side for Desktop */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left space-y-10">
          <div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 leading-none uppercase">
              <span className="glitch-text text-cyan-400 drop-shadow-[0_0_15px_rgba(0,243,255,0.8)]" data-text="SYSTEM">SYSTEM</span>
              <br />
              <span className="glitch-text text-fuchsia-500 drop-shadow-[0_0_15px_rgba(255,0,255,0.8)]" data-text="FAILURE">FAILURE</span>
            </h1>
            <p className="text-cyan-400 font-mono text-2xl uppercase tracking-widest border-l-4 border-fuchsia-500 pl-4 animate-pulse">
              [ ERROR: SNAKE_PROTOCOL_BREACH ]
            </p>
          </div>
          
          <div className="w-full">
            <MusicPlayer />
          </div>
        </div>

        {/* Game Area */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end">
          <SnakeGame />
        </div>

      </div>
    </div>
  );
}
