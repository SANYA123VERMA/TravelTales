import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music, Waves, CloudRain, Trees } from 'lucide-react';

const AUDIO_TRACKS = {
  ocean: 'https://www.soundjay.com/nature/sounds/ocean-wave-1.mp3',
  rain: 'https://www.soundjay.com/nature/sounds/rain-07.mp3',
  forest: 'https://www.soundjay.com/nature/sounds/cricket-chirping-1.mp3',
};

const AmbientAudioPlayer = () => {
  const [enabled, setEnabled] = useState(localStorage.getItem('tt_sound_enabled') === 'true');
  const [type, setType] = useState(localStorage.getItem('tt_sound_type') || 'ocean');
  const [volume, setVolume] = useState(parseFloat(localStorage.getItem('tt_sound_volume') || '0.5'));
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const audioRef = useRef(null);

  // Synchronize state with localStorage settings
  const syncSettings = () => {
    const isEnabled = localStorage.getItem('tt_sound_enabled') === 'true';
    const soundType = localStorage.getItem('tt_sound_type') || 'ocean';
    const soundVolume = parseFloat(localStorage.getItem('tt_sound_volume') || '0.5');

    setEnabled(isEnabled);
    setType(soundType);
    setVolume(soundVolume);
  };

  useEffect(() => {
    window.addEventListener('tt_audio_settings_changed', syncSettings);
    return () => {
      window.removeEventListener('tt_audio_settings_changed', syncSettings);
    };
  }, []);

  // Update audio object sources/volumes
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }

    const audio = audioRef.current;
    
    // If enabled, play, otherwise pause
    if (enabled) {
      const srcUrl = AUDIO_TRACKS[type] || AUDIO_TRACKS.ocean;
      if (audio.src !== srcUrl) {
        audio.src = srcUrl;
        audio.load();
      }
      
      audio.volume = volume;
      
      // Handle play and browser autoplay policy restrictions
      audio.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.warn('Autoplay prevented by browser policy. Interaction needed.');
          setIsPlaying(false);
        });
    } else {
      audio.pause();
      setIsPlaying(false);
    }

    return () => {
      // Don't stop audio on every single minor state render, only when unmounting or changing type
    };
  }, [enabled, type]);

  // Adjust volume separately to avoid reloading audio source
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Handle clicking the widget directly to toggle mute/play status
  const handleTogglePlay = () => {
    const nextEnabled = !enabled;
    localStorage.setItem('tt_sound_enabled', nextEnabled ? 'true' : 'false');
    setEnabled(nextEnabled);
    window.dispatchEvent(new Event('tt_audio_settings_changed'));
  };

  // Get active icon
  const getTrackIcon = () => {
    switch (type) {
      case 'ocean': return <Waves size={16} className="text-teal-400" />;
      case 'rain': return <CloudRain size={16} className="text-sky-400" />;
      case 'forest': return <Trees size={16} className="text-emerald-400" />;
      default: return <Music size={16} className="text-teal-400" />;
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-55 flex items-center space-x-2">
      {/* Floating Control Button */}
      <div className="relative">
        <button
          onClick={handleTogglePlay}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          className={`p-3 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-110 active:scale-95 border ${
            isPlaying
              ? 'bg-gradient-to-tr from-teal-500/80 to-emerald-600/80 hover:from-teal-650 hover:to-emerald-750 border-teal-500/30 text-white backdrop-blur-md animate-pulse'
              : 'bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 backdrop-blur-md'
          }`}
        >
          {isPlaying ? (
            <div className="flex items-center space-x-1">
              {getTrackIcon()}
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          ) : (
            <VolumeX size={18} />
          )}
        </button>

        {/* Hover info tooltip */}
        {showTooltip && (
          <div className="absolute right-0 bottom-14 w-48 p-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl text-left text-xs font-semibold animate-fade-in z-55">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-855 dark:text-slate-200">Ambient Sound</span>
              <span className="text-[10px] text-teal-500 font-bold uppercase">{enabled ? 'Active' : 'Muted'}</span>
            </div>
            <p className="text-[10px] text-slate-450 dark:text-slate-500 mb-2 leading-tight">
              {enabled 
                ? `Playing loopable ${type} ambience at ${Math.round(volume * 100)}% volume.`
                : 'Click to enable relaxing soundscape.'}
            </p>
            <div className="text-[9px] text-slate-400 dark:text-slate-500 italic">
              Adjust tracks & volume in Settings
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AmbientAudioPlayer;
