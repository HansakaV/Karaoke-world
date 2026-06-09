'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, User, Music, Loader2, Play, Pause, ArrowLeft } from 'lucide-react';

/**
 * Type Definition for Song
 */
interface Song {
  id: string;
  title: string;
  artist: string;
  youtubeId: string;
  category: string;
}

/**
 * Mock Data simulating a database (like Supabase)
 */
const INITIAL_DATABASE: Song[] = [
  { id: '1', title: 'Bohemian Rhapsody', artist: 'Queen', youtubeId: 'fJ9rUzIMcZQ', category: 'Rock' },
  { id: '2', title: 'My Way', artist: 'Frank Sinatra', youtubeId: 'qQzdAsjWGPg', category: 'Classical Pop' },
  { id: '3', title: 'Nessun Dorma', artist: 'Luciano Pavarotti', youtubeId: 'cWc7vYjgnTs', category: 'Opera' },
  { id: '4', title: 'Fly Me To The Moon', artist: 'Frank Sinatra', youtubeId: 'ZEcqHA7dbwM', category: 'Jazz' },
  { id: '5', title: 'La Vie En Rose', artist: 'Edith Piaf', youtubeId: 'kFzViYkZAz4', category: 'Chanson' },
  { id: '6', title: 'Hallelujah', artist: 'Leonard Cohen', youtubeId: 'ttEMIjlNYUQ', category: 'Acoustic' },
  { id: '7', title: 'At Last', artist: 'Etta James', youtubeId: 'S-cbOl96RFM', category: 'Soul' },
  { id: '8', title: 'What A Wonderful World', artist: 'Louis Armstrong', youtubeId: 'V1bFr2SWP1I', category: 'Jazz' },
  { id: '9', title: 'Caruso', artist: 'Andrea Bocelli', youtubeId: 'JTEFKFiXSx4', category: 'Classical Vocal' },
  { id: '10', title: 'Yesterday', artist: 'The Beatles', youtubeId: 'jo505ZyaCbA', category: 'Classic Rock' }
];

const MOCK_LYRICS = [
  { time: 0, text: "♪ (Music playing) ♪" },
  { time: 5, text: "Is this the real life?" },
  { time: 10, text: "Is this just fantasy?" },
  { time: 15, text: "Caught in a landslide" },
  { time: 20, text: "No escape from reality" },
  { time: 25, text: "Open your eyes" },
  { time: 30, text: "Look up to the skies and see" },
  { time: 35, text: "I'm just a poor boy, I need no sympathy" },
  { time: 42, text: "Because I'm easy come, easy go" },
  { time: 47, text: "Little high, little low" },
  { time: 52, text: "Any way the wind blows doesn't really matter to me, to me" },
];

const GENERIC_LYRICS = [
  { time: 0, text: "♪ (Beautiful introductory music) ♪" },
  { time: 4, text: "Here comes the first verse..." },
  { time: 10, text: "Singing beautifully into the night" },
  { time: 16, text: "A classic melody fills the air" },
  { time: 22, text: "Hold the note..." },
  { time: 28, text: "And we transition to the chorus" },
  { time: 34, text: "Oh, what a timeless masterpiece!" },
  { time: 40, text: "The rhythm carries us away" },
  { time: 46, text: "Another beautiful verse" },
  { time: 52, text: "Fading slowly..." }
];

/**
 * Global 3D Object (Solid Colors / No Gradients)
 */
const Spinning3DObject = () => (
  <div className="fixed bottom-12 right-12 z-[100] [perspective:800px] pointer-events-none hidden sm:block">
    <motion.div
      animate={{ rotateX: [0, 360], rotateY: [0, 360] }}
      transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      className="w-16 h-16 relative [transform-style:preserve-3d]"
    >
      {/* Front (Vibrant Accents to replace gradient neons) */}
      <div className="absolute inset-0 border-4 border-[#232323] bg-[#ff3b3b] [transform:translateZ(32px)] flex items-center justify-center font-serif font-black text-white text-2xl shadow-inner">K</div>
      {/* Back */}
      <div className="absolute inset-0 border-4 border-[#232323] bg-[#00a884] [transform:rotateY(180deg)_translateZ(32px)] flex items-center justify-center font-serif font-black text-[#232323] text-2xl shadow-inner">W</div>
      {/* Right */}
      <div className="absolute inset-0 border-4 border-[#232323] bg-[#f4ebd0] [transform:rotateY(90deg)_translateZ(32px)] flex items-center justify-center font-bold text-[#232323] text-2xl">♫</div>
      {/* Left */}
      <div className="absolute inset-0 border-4 border-[#232323] bg-[#f4ebd0] [transform:rotateY(-90deg)_translateZ(32px)] flex items-center justify-center font-bold text-[#232323] text-2xl">♫</div>
      {/* Top */}
      <div className="absolute inset-0 border-4 border-[#232323] bg-[#232323] [transform:rotateX(90deg)_translateZ(32px)]"></div>
      {/* Bottom */}
      <div className="absolute inset-0 border-4 border-[#232323] bg-[#232323] [transform:rotateX(-90deg)_translateZ(32px)]"></div>
    </motion.div>
  </div>
);

/**
 * Main Single Page Application Content
 */
export default function Page() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<Song[]>(INITIAL_DATABASE);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSong, setActiveSong] = useState<Song | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Mock Supabase Client Fetch Logic
  useEffect(() => {
    const mockSupabaseFetch = setTimeout(() => {
      if (!debouncedQuery) {
        setResults(INITIAL_DATABASE);
      } else {
        const lowerQ = debouncedQuery.toLowerCase();
        const filtered = INITIAL_DATABASE.filter(song => 
          song.title.toLowerCase().includes(lowerQ) || 
          song.artist.toLowerCase().includes(lowerQ)
        );
        setResults(filtered);
      }
      setIsLoading(false);
    }, 500); // Faking network latency

    return () => clearTimeout(mockSupabaseFetch);
  }, [debouncedQuery]);

  // Player Timer
  useEffect(() => {
    if (activeSong) {
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [activeSong]);

  useEffect(() => {
    if (activeSong && isPlaying) {
      const interval = setInterval(() => {
        setCurrentTime(t => t + 0.1);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [activeSong, isPlaying]);

  const togglePlay = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const func = isPlaying ? 'pauseVideo' : 'playVideo';
      iframeRef.current.contentWindow.postMessage(`{"event":"command","func":"${func}","args":""}`, '*');
    }
    setIsPlaying(!isPlaying);
  };

  const activeLyrics = activeSong?.id === '1' ? MOCK_LYRICS : GENERIC_LYRICS;
  const currentLyricIndex = [...activeLyrics].reverse().findIndex(l => l.time <= currentTime);
  const currentLyric = currentLyricIndex >= 0 ? activeLyrics[activeLyrics.length - 1 - currentLyricIndex] : activeLyrics[0];

  return (
    <main className="relative w-full min-h-screen overflow-x-hidden selection:bg-[#ff3b3b] selection:text-white">
      {/* Global 3D Object across all views */}
      <Spinning3DObject />

      <AnimatePresence mode="wait">
        {!activeSong ? (
          /* ================================ */
          /* Component 1: Search View         */
          /* ================================ */
          <motion.div
            key="search-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="max-w-6xl mx-auto px-4 md:px-6 py-12 md:py-32 flex flex-col items-center"
          >
              {/* Hero / Header */}
              <div className="text-center mb-10 md:mb-16 space-y-4">
                <h1 className="font-serif text-5xl sm:text-6xl md:text-8xl font-black text-[#ff3b3b] shadow-solid drop-shadow-[4px_4px_0_theme(colors.black)] md:drop-shadow-[6px_6px_0_theme(colors.black)] tracking-tight">
                  KaraokeWorld
                </h1>
                <p className="font-serif text-lg sm:text-xl md:text-2xl font-medium tracking-wide text-[#232323] italic opacity-80">
                  A Library of Timeless Classics
                </p>
              </div>

              {/* Smart Search Bar */}
              <div className="relative w-full max-w-3xl mb-10 md:mb-16">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-[#232323]" strokeWidth={3} />
              </div>
              <input
                type="text"
                placeholder="Search by title or artist..."
                value={searchQuery}
                onChange={(e) => {
          setSearchQuery(e.target.value);
          setIsLoading(true);
        }}
                className="w-full pl-12 sm:pl-14 pr-14 sm:pr-16 py-4 sm:py-5 bg-[#f4ebd0] border-4 border-[#232323] shadow-[6px_6px_0_0_#232323] md:shadow-[8px_8px_0_0_#232323] text-lg sm:text-xl font-serif text-[#232323] font-bold placeholder:text-[#232323]/50 focus:outline-none focus:shadow-[8px_8px_0_0_#232323] md:focus:shadow-[12px_12px_0_0_#232323] focus:-translate-y-1 focus:-translate-x-1 transition-all duration-200"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-5 flex items-center text-[#232323] hover:text-[#ff3b3b] transition-colors"
                >
                  <X className="h-6 w-6" strokeWidth={3} />
                </button>
              )}
            </div>

            {/* Loading Feedback */}
            {isLoading && (
              <div className="flex items-center justify-center py-12 gap-3 font-serif font-bold text-xl">
                <Loader2 className="w-8 h-8 animate-spin" /> Fetching Archives...
              </div>
            )}

            {/* Catalogue Grid */}
            {!isLoading && results.length > 0 && (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {results.map((song) => (
                  <motion.button
                    layoutId={`song-card-${song.id}`}
                    key={song.id}
                    onClick={() => setActiveSong(song)}
                    whileHover={{ y: -6, x: -6, boxShadow: '8px 8px 0 0 #232323' }}
                    whileTap={{ y: 0, x: 0, boxShadow: '0px 0px 0 0 #232323' }}
                    className="flex flex-col text-left p-5 md:p-6 bg-[#f4ebd0] border-4 border-[#232323] shadow-[4px_4px_0_0_#232323] transition-all bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] group relative overflow-hidden"
                  >
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-[#00a884] rotate-12 border-4 border-[#232323] opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="mb-4 inline-flex items-center px-3 py-1 border-2 border-[#232323] text-sm font-bold bg-[#ff3b3b] text-white">
                      {song.category}
                    </div>
                    
                    <h3 className="text-2xl font-serif font-black mb-2 leading-tight relative z-10">{song.title}</h3>
                    <p className="font-sans font-bold flex items-center gap-2 opacity-80 relative z-10">
                      <User className="w-4 h-4" /> {song.artist}
                    </p>
                  </motion.button>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && results.length === 0 && (
              <div className="py-20 text-center font-serif text-2xl text-[#232323] opacity-70">
                <Music className="w-16 h-16 mx-auto mb-4 opacity-50" />
                No dusty records found for &quot;{searchQuery}&quot;
              </div>
            )}
          </motion.div>
        ) : (
          /* ================================ */
          /* Component 2: Book Player View    */
          /* ================================ */
          <motion.div
            key="player-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-8 lg:p-12 bg-white/90 backdrop-blur-sm"
          >
            <motion.div 
              layoutId={`song-card-${activeSong.id}`}
              className="relative w-full h-full max-w-5xl max-h-[96vh] md:max-h-screen bg-[#f4ebd0] border-4 border-[#232323] shadow-[8px_8px_0_0_#232323] md:shadow-[16px_16px_0_0_#232323] flex flex-col p-4 sm:p-8 md:p-16 ring-4 md:ring-8 ring-[#f4ebd0] ring-inset overflow-hidden"
            >
              {/* Paper Texture Overlay */}
              <div className="absolute inset-0 z-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] opacity-80 mix-blend-multiply" />
              
              {/* Thick Inner Solid Boundary simulating Vintage Vignette without using blurred shadow gradients */}
              <div className="absolute inset-0 z-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 120px rgba(0,0,0,0.65)' }} />

              {/* Close Action / Home */}
              <div className="absolute top-4 right-4 md:top-8 md:right-8 z-20">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveSong(null)}
                  className="flex items-center gap-2 font-serif font-black text-xs sm:text-sm md:text-base border-2 border-[#232323] bg-white px-3 md:px-4 py-2 shadow-[2px_2px_0_0_#232323] hover:bg-[#ff3b3b] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4 md:w-5 md:h-5" strokeWidth={3}/> CLOSE BOOK
                </motion.button>
              </div>

              {/* Header: Title and Artist */}
              <div className="relative z-10 text-center flex flex-col items-center mt-4 md:mt-8">
                <div className="w-16 h-1 bg-[#ff3b3b] mb-4 border border-[#232323]" />
                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-black text-[#232323] mb-2 drop-shadow-sm tracking-tight leading-tight">
                  {activeSong.title}
                </h2>
                <h3 className="font-serif text-lg sm:text-xl md:text-2xl text-[#232323] italic opacity-90 max-w-2xl px-2 sm:px-4 flex items-center justify-center gap-2 sm:gap-3">
                  <span className="w-4 sm:w-8 h-px bg-[#232323] opacity-40"></span>
                  {activeSong.artist}
                  <span className="w-4 sm:w-8 h-px bg-[#232323] opacity-40"></span>
                </h3>
              </div>

              {/* Dynamic Centered Lyrics */}
              <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full px-4 text-center my-8 min-h-[250px]">
                <AnimatePresence mode="popLayout">
                  <motion.p
                    key={currentLyric.time}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20, filter: 'blur(4px)' }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="font-serif font-black text-3xl md:text-4xl lg:text-5xl text-[#232323] tracking-tight leading-tight max-w-3xl"
                  >
                    {currentLyric.text}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Hidden YouTube Player */}
              <div className="w-0 h-0 absolute pointer-events-none opacity-0 overflow-hidden">
                <iframe
                  ref={iframeRef}
                  src={`https://www.youtube.com/embed/${activeSong.youtubeId}?autoplay=1&enablejsapi=1&modestbranding=1&rel=0`}
                  title={activeSong.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>

              {/* Controls */}
              <div className="relative z-10 flex items-center justify-between mt-auto px-4 md:px-8 border-t-2 border-[#232323]/20 pt-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveSong(null)}
                  className="flex items-center gap-2 font-serif font-bold text-sm md:text-base text-[#232323] bg-transparent hover:text-[#ff3b3b] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" strokeWidth={2}/> Back to Library
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '4px 4px 0 0 #232323' }}
                  whileTap={{ scale: 0.95, boxShadow: '0px 0px 0 0 #232323' }}
                  onClick={togglePlay}
                  className="flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full border-4 border-[#232323] bg-[#00a884] text-[#232323] shadow-[4px_4px_0_0_#232323] transition-all hover:bg-[#ff3b3b] hover:text-white"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 md:w-8 md:h-8 fill-current" strokeWidth={0} />
                  ) : (
                    <Play className="w-6 h-6 md:w-8 md:h-8 fill-current translate-x-0.5" strokeWidth={0} />
                  )}
                </motion.button>
                
                <div className="hidden sm:flex text-sm font-serif font-bold text-[#232323]/50 w-[120px] justify-end">
                  {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
