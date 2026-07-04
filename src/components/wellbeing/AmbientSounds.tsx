import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SoundType = 'ocean' | 'rain' | 'forest' | 'none';

const sounds: { id: SoundType; name: string; emoji: string }[] = [
  { id: 'none', name: 'Fără sunet', emoji: '🔇' },
  { id: 'ocean', name: 'Ocean', emoji: '🌊' },
  { id: 'rain', name: 'Ploaie', emoji: '🌧️' },
  { id: 'forest', name: 'Pădure', emoji: '🌲' },
];

function createOceanSound(audioContext: AudioContext): (OscillatorNode | AudioBufferSourceNode)[] {
  const nodes: (OscillatorNode | AudioBufferSourceNode)[] = [];

  const bufferSize = audioContext.sampleRate * 2;
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1);
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();

  source.buffer = buffer;
  source.loop = true;

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, audioContext.currentTime);

  lfo.frequency.setValueAtTime(0.1, audioContext.currentTime);
  lfoGain.gain.setValueAtTime(0.08, audioContext.currentTime);
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);

  gain.gain.setValueAtTime(0.15, audioContext.currentTime);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);

  source.start();
  lfo.start();
  nodes.push(source);

  return nodes;
}

function createRainSound(audioContext: AudioContext): AudioBufferSourceNode[] {
  const bufferSize = audioContext.sampleRate * 2;
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.5;
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  source.buffer = buffer;
  source.loop = true;

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2000, audioContext.currentTime);
  filter.Q.setValueAtTime(0.5, audioContext.currentTime);

  gain.gain.setValueAtTime(0.12, audioContext.currentTime);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);

  source.start();
  return [source];
}

function createForestSound(audioContext: AudioContext): AudioBufferSourceNode[] {
  const nodes: AudioBufferSourceNode[] = [];

  const bufferSize = audioContext.sampleRate * 3;
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {

    const wind = (Math.random() * 2 - 1) * 0.3;
    const rustle = Math.random() > 0.97 ? (Math.random() - 0.5) * 0.4 : 0;
    data[i] = wind + rustle;
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const highFilter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  source.buffer = buffer;
  source.loop = true;

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, audioContext.currentTime);

  highFilter.type = 'highpass';
  highFilter.frequency.setValueAtTime(200, audioContext.currentTime);

  gain.gain.setValueAtTime(0.1, audioContext.currentTime);

  source.connect(filter);
  filter.connect(highFilter);
  highFilter.connect(gain);
  gain.connect(audioContext.destination);

  source.start();
  nodes.push(source);

  return nodes;
}

interface AmbientSoundsProps {
  isPlaying: boolean;
}

export function AmbientSounds({ isPlaying }: AmbientSoundsProps) {
  const [selectedSound, setSelectedSound] = useState<SoundType>('none');
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundNodesRef = useRef<(OscillatorNode | AudioBufferSourceNode)[]>([]);

  const stopCurrentSound = () => {
    soundNodesRef.current.forEach(node => {
      try {
        node.stop();
      } catch (e) {

      }
    });
    soundNodesRef.current = [];
  };

  const playSound = (type: SoundType) => {
    stopCurrentSound();

    if (type === 'none') return;

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    const ctx = audioContextRef.current;

    switch (type) {
      case 'ocean':
        soundNodesRef.current = createOceanSound(ctx);
        break;
      case 'rain':
        soundNodesRef.current = createRainSound(ctx);
        break;
      case 'forest':
        soundNodesRef.current = createForestSound(ctx);
        break;
    }
  };

  useEffect(() => {
    if (isPlaying && selectedSound !== 'none') {
      playSound(selectedSound);
    } else {
      stopCurrentSound();
    }

    return () => stopCurrentSound();
  }, [isPlaying, selectedSound]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {selectedSound === 'none' ? (
          <VolumeX className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
        <span>Sunet ambient</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {sounds.map((sound) => (
          <Button
            key={sound.id}
            variant={selectedSound === sound.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedSound(sound.id)}
            className="text-sm"
          >
            <span className="mr-1">{sound.emoji}</span>
            {sound.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
