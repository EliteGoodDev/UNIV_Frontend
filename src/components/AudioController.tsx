import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import '../styles/components/AudioController.css';

const AudioController: React.FC = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [isAudioLoaded, setIsAudioLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const startTimeRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);
  const fadeIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const initializeAudioContext = async () => {
      try {
        // Create audio context first
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContext();
        
        // Create gain node
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = 0.25;
        gainNodeRef.current.connect(audioContextRef.current.destination);

        // Fetch audio file with proper error handling
        const response = await fetch('/audio/universe_intro.mp3');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        if (!arrayBuffer || arrayBuffer.byteLength === 0) {
          throw new Error('Invalid audio file data');
        }

        // Decode audio data with error handling
        try {
          const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
          audioBufferRef.current = audioBuffer;
          setIsAudioLoaded(true);
        } catch (decodeError) {
          console.error('Audio decoding error:', decodeError);
          throw decodeError;
        }
      } catch (error) {
        console.error('Audio initialization error:', error);
        if (retryCount < maxRetries) {
          setRetryCount(prev => prev + 1);
          setTimeout(initializeAudioContext, 1000);
        }
      }
    };

    initializeAudioContext();

    return () => {
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      }
      if (gainNodeRef.current) {
        gainNodeRef.current.disconnect();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [retryCount]);

  const fadeAudio = (fadeOut: boolean, duration: number = 500) => {
    if (!gainNodeRef.current) return;

    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }

    const startVolume = fadeOut ? 0.25 : 0;
    const endVolume = fadeOut ? 0 : 0.25;
    const steps = 20;
    const stepTime = duration / steps;
    const volumeStep = (endVolume - startVolume) / steps;
    let currentStep = 0;

    gainNodeRef.current.gain.value = startVolume;

    fadeIntervalRef.current = window.setInterval(() => {
      if (currentStep >= steps) {
        if (fadeIntervalRef.current) {
          clearInterval(fadeIntervalRef.current);
          fadeIntervalRef.current = null;
        }
        return;
      }

      currentStep++;
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.value = startVolume + (volumeStep * currentStep);
      }
    }, stepTime);
  };

  const createAndStartSource = (fadeIn: boolean = true) => {
    if (!audioContextRef.current || !audioBufferRef.current || !gainNodeRef.current) return;

    // Stop previous source if it exists
    if (sourceNodeRef.current) {
      const elapsedTime = audioContextRef.current.currentTime - startTimeRef.current;
      offsetRef.current = (offsetRef.current + elapsedTime) % audioBufferRef.current.duration;
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
    }

    // Create new source
    sourceNodeRef.current = audioContextRef.current.createBufferSource();
    sourceNodeRef.current.buffer = audioBufferRef.current;
    sourceNodeRef.current.loop = true;

    // Connect source to gain node
    sourceNodeRef.current.connect(gainNodeRef.current);

    // Handle source ending
    sourceNodeRef.current.onended = () => {
      if (isPlaying && !isMuted) {
        // Only restart if it wasn't stopped manually
        if (sourceNodeRef.current?.playbackRate.value !== 0) {
          createAndStartSource(false);
        }
      }
    };

    // Start playback from the current offset
    try {
      startTimeRef.current = audioContextRef.current.currentTime;
      sourceNodeRef.current.start(0, offsetRef.current);
      if (fadeIn) {
        fadeAudio(false);
      }
      setIsPlaying(true);
    } catch (error) {
      console.error('Error starting audio source:', error);
      setIsPlaying(false);
    }
  };

  const toggleMute = async () => {
    if (!isAudioLoaded || !audioContextRef.current) return;

    try {
      // Resume audio context if it's suspended
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const newMutedState = !isMuted;
      setIsMuted(newMutedState);

      if (newMutedState) {
        // Fade out and stop playback
        fadeAudio(true);
        setTimeout(() => {
          if (sourceNodeRef.current) {
            const elapsedTime = audioContextRef.current!.currentTime - startTimeRef.current;
            offsetRef.current = (offsetRef.current + elapsedTime) % audioBufferRef.current!.duration;
            sourceNodeRef.current.stop();
            sourceNodeRef.current.disconnect();
            sourceNodeRef.current = null;
          }
          setIsPlaying(false);
        }, 500);
      } else {
        // Start playback from the current offset
        createAndStartSource();
      }
    } catch (error) {
      console.error('Error toggling audio:', error);
      setIsMuted(true);
      setIsPlaying(false);
    }
  };

  // Handle visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!audioContextRef.current) return;

      if (document.hidden) {
        // Page is hidden, fade out and pause audio
        if (sourceNodeRef.current && isPlaying && !isMuted) {
          fadeAudio(true, 300);
          setTimeout(() => {
            if (sourceNodeRef.current) {
              const elapsedTime = audioContextRef.current!.currentTime - startTimeRef.current;
              offsetRef.current = (offsetRef.current + elapsedTime) % audioBufferRef.current!.duration;
              sourceNodeRef.current.stop();
              sourceNodeRef.current.disconnect();
              sourceNodeRef.current = null;
            }
          }, 300);
        }
      } else {
        // Page is visible again, resume audio if it was playing
        if (!isMuted && isPlaying) {
          createAndStartSource();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isMuted, isPlaying]);

  return (
    <div className="audio-controller">
      <button 
        onClick={toggleMute} 
        className={`audio-button ${!isAudioLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={!isAudioLoaded}
        title={isMuted ? "Unmute" : "Mute"}
      >
        {isMuted ? (
          <VolumeX size={24} />
        ) : (
          <Volume2 
            size={24} 
            className={isPlaying ? "animate-pulse" : ""}
          />
        )}
      </button>
    </div>
  );
};

export default AudioController;