import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Crosshair,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Upload,
  Wand2,
} from 'lucide-react';
import { AI_PILLARS } from '../data/portfolioData';

const STUDIO_SAMPLES = [
  {
    id: 'prism-sample',
    label: 'Sculptural Prisms',
    src: '/src/assets/images/design_social_campaign_1795878334076.jpg',
  },
  {
    id: 'ascend-sample',
    label: 'Studio Workspace',
    src: '/src/assets/images/project_ascend_studio_1795878333834.jpg',
  },
  {
    id: 'poster-sample',
    label: 'Gallery Poster',
    src: '/src/assets/images/design_poster_kinetic_1795878333741.jpg',
  },
];

function float32ToPcmBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64PcmToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(new ArrayBuffer(int16.length * 4));
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

async function imageUrlToBase64Jpeg(
  src: string
): Promise<{ data: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 1024;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not acquire 2D canvas context.'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const commaIdx = dataUrl.indexOf(',');
      resolve({
        data: dataUrl.slice(commaIdx + 1),
        mimeType: 'image/jpeg',
      });
    };
    img.onerror = () => reject(new Error('Failed to load image onto studio canvas.'));
    img.src = src;
  });
}

export const AiStudioSection: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string>(STUDIO_SAMPLES[0].src);
  const [currentImage, setCurrentImage] = useState<string>(STUDIO_SAMPLES[0].src);
  const [history, setHistory] = useState<string[]>([]);
  const [point, setPoint] = useState<{ x: number; y: number }>({ x: 46, y: 44 });
  const [instruction, setInstruction] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [lastEditNote, setLastEditNote] = useState<string | null>(null);

  // Live API WebSocket & Web Audio states
  const [liveConnected, setLiveConnected] = useState<boolean>(false);
  const [liveConnecting, setLiveConnecting] = useState<boolean>(false);
  const [liveTranscripts, setLiveTranscripts] = useState<
    Array<{ role: 'user' | 'assistant' | 'system'; text: string }>
  >([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const currentImageRef = useRef<string>(currentImage);
  const pointRef = useRef<{ x: number; y: number }>(point);
  const frameIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    currentImageRef.current = currentImage;
  }, [currentImage]);

  useEffect(() => {
    pointRef.current = point;
  }, [point]);

  const stopAudioPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped
      }
    }
    activeSourcesRef.current = [];
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const playPcmChunk = useCallback((base64Pcm: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    const floatData = base64PcmToFloat32(base64Pcm);
    const audioBuffer = ctx.createBuffer(1, floatData.length, 24000);
    audioBuffer.copyToChannel(floatData, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + audioBuffer.duration;
    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
    };
  }, []);

  const stopLiveSession = useCallback(() => {
    if (frameIntervalRef.current) {
      window.clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => undefined);
      inputCtxRef.current = null;
    }
    stopAudioPlayback();
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => undefined);
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    setLiveConnected(false);
    setLiveConnecting(false);
  }, [stopAudioPlayback]);

  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, [stopLiveSession]);

  const sendImageSnapshotToLive = useCallback(async (imgSrc: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    try {
      const encoded = await imageUrlToBase64Jpeg(imgSrc);
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'image',
            data: encoded.data,
            mimeType: encoded.mimeType,
          })
        );
      }
    } catch {
      // Ignore frame conversion failure
    }
  }, []);

  const startLiveSession = async () => {
    if (liveConnected || liveConnecting) {
      stopLiveSession();
      return;
    }

    setEditError(null);
    setLiveConnecting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      wsRef.current = ws;

      ws.onopen = async () => {
        await sendImageSnapshotToLive(currentImageRef.current);
        ws.send(
          JSON.stringify({
            type: 'point',
            x: pointRef.current.x,
            y: pointRef.current.y,
          })
        );

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const base64 = float32ToPcmBase64(e.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({ type: 'audio', data: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);

        // Keep Live vision synced at max 1 FPS
        frameIntervalRef.current = window.setInterval(() => {
          sendImageSnapshotToLive(currentImageRef.current);
        }, 1500);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as {
            type?: string;
            data?: string;
            text?: string;
            imageUrl?: string;
            instruction?: string;
            error?: string;
          };

          if (msg.type === 'ready') {
            setLiveConnecting(false);
            setLiveConnected(true);
            setLiveTranscripts((prev) => [
              ...prev.slice(-6),
              {
                role: 'system',
                text: 'Voice studio connected. Point anywhere on the picture and describe your change.',
              },
            ]);
          } else if (msg.type === 'audio' && msg.data) {
            playPcmChunk(msg.data);
          } else if (msg.type === 'interrupted') {
            stopAudioPlayback();
          } else if (msg.type === 'inputTranscript' && msg.text) {
            setLiveTranscripts((prev) => [
              ...prev.slice(-6),
              { role: 'user', text: msg.text! },
            ]);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            setLiveTranscripts((prev) => [
              ...prev.slice(-6),
              { role: 'assistant', text: msg.text! },
            ]);
          } else if (msg.type === 'editStarted') {
            setIsEditing(true);
            setEditError(null);
            setLastEditNote(`Applying with Nano Banana: "${msg.instruction ?? ''}"`);
          } else if (msg.type === 'editedImage' && msg.imageUrl) {
            setIsEditing(false);
            setHistory((prev) => [...prev, currentImageRef.current]);
            setCurrentImage(msg.imageUrl);
            setLastEditNote(`Edited at pointed region: ${msg.instruction ?? ''}`);
          } else if (msg.type === 'editError' || msg.type === 'error') {
            setIsEditing(false);
            setEditError(msg.error ?? 'Live studio encountered an error.');
          } else if (msg.type === 'closed') {
            stopLiveSession();
          }
        } catch {
          // Ignore invalid JSON
        }
      };

      ws.onerror = () => {
        setEditError(
          'Unable to connect to the Live API WebSocket. Ensure the full-stack server is running.'
        );
        stopLiveSession();
      };

      ws.onclose = () => {
        stopLiveSession();
      };
    } catch (err) {
      setEditError(
        err instanceof Error
          ? err.message
          : 'Microphone access or Live API connection was declined.'
      );
      stopLiveSession();
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPoint({ x, y });

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'point', x, y }));
    }
  };

  const handleSelectSample = (src: string) => {
    setOriginalImage(src);
    setCurrentImage(src);
    setHistory([]);
    setEditError(null);
    setLastEditNote(null);
    sendImageSnapshotToLive(src);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleSelectSample(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleManualEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed || isEditing) return;

    setIsEditing(true);
    setEditError(null);

    try {
      const encoded = await imageUrlToBase64Jpeg(currentImage);
      const res = await fetch('/api/studio/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: encoded.data,
          mimeType: encoded.mimeType,
          pointX: point.x,
          pointY: point.y,
          instruction: trimmed,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Backend API endpoint is unavailable in static-only preview. Run the Node server to use Nano Banana editing.'
        );
      }

      const payload = (await res.json()) as {
        imageUrl?: string;
        modelNote?: string;
        error?: string;
      };

      if (!res.ok || !payload.imageUrl) {
        throw new Error(payload.error || 'Image edit failed.');
      }

      setHistory((prev) => [...prev, currentImage]);
      setCurrentImage(payload.imageUrl);
      setLastEditNote(`Edited at (${point.x.toFixed(0)}%, ${point.y.toFixed(0)}%): ${trimmed}`);
      setInstruction('');
      sendImageSnapshotToLive(payload.imageUrl);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to apply image edit.');
    } finally {
      setIsEditing(false);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrentImage(previous);
    setEditError(null);
    sendImageSnapshotToLive(previous);
  };

  const handleReset = () => {
    setCurrentImage(originalImage);
    setHistory([]);
    setEditError(null);
    setLastEditNote(null);
    sendImageSnapshotToLive(originalImage);
  };

  return (
    <section
      id="ai-technology"
      className="relative py-24 lg:py-32 bg-[#09090B] text-white overflow-hidden"
    >
      {/* Subtle dark ambient illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-gradient-to-b from-white/[0.06] to-transparent blur-3xl rounded-full"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-zinc-400 mb-3">
            Artificial Intelligence &amp; Innovation
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance">
            Exploring the Future with AI
          </h2>
          <p className="mt-4 text-base text-zinc-400 leading-relaxed">
            Exploring how multimodal intelligence, real-time voice, and creative design
            tools combine into intuitive human experiences.
          </p>
        </div>

        {/* 6 AI & Technology Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {AI_PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.index}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="rounded-2xl p-7 bg-[#121216] border border-white/10 hover:border-white/25 transition-colors duration-200"
            >
              <span className="font-mono text-xs text-zinc-500 tabular-nums">
                {pillar.index}
              </span>
              <h3 className="font-display text-lg font-semibold text-white mt-3">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                {pillar.description}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Interactive Point & Speak AI Image Studio (Live API + Nano Banana) */}
        <div className="rounded-2xl bg-[#111115] border border-white/15 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <p className="text-xs text-zinc-400 uppercase tracking-[0.2em]">
                Interactive Experiment · Live API &amp; Nano Banana
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
                Point &amp; Speak Image Studio
              </h3>
              <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
                Click anywhere on a picture to place the pointer, then start a Gemini Live
                voice session—or type below—to tell Nano Banana how to change that exact
                area.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>Upload Picture</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={startLiveSession}
                disabled={liveConnecting}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  liveConnected
                    ? 'bg-red-500/90 hover:bg-red-500 text-white'
                    : 'bg-white text-[#09090B] hover:bg-zinc-200'
                }`}
              >
                {liveConnecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting Voice...</span>
                  </>
                ) : liveConnected ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <MicOff className="w-4 h-4" />
                    <span>End Voice Session</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Start Voice Session</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Canvas Area */}
            <div className="lg:col-span-7 space-y-4">
              <div
                onClick={handleCanvasClick}
                role="button"
                tabIndex={0}
                aria-label="Interactive image canvas. Click to point at a part of the picture."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                  }
                }}
                className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-black border border-white/15 cursor-crosshair select-none"
              >
                <img
                  src={currentImage}
                  alt="Interactive studio canvas"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain pointer-events-none"
                />

                {/* Precision Target Reticle */}
                <div
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                >
                  <span className="w-10 h-10 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(0,0,0,0.65)] flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
                    <Crosshair className="w-4 h-4 text-white" />
                  </span>
                </div>

                {isEditing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center gap-3">
                    <Loader2 className="w-7 h-7 animate-spin text-white" />
                    <p className="text-xs font-medium text-white tracking-wide">
                      Nano Banana is editing the pointed region...
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {STUDIO_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample.src)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        originalImage === sample.src
                          ? 'bg-white text-[#09090B]'
                          : 'bg-white/10 text-zinc-300 hover:bg-white/15'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={history.length === 0 || isEditing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-40 text-xs text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={history.length === 0 || isEditing}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-40 text-xs text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Original
                  </button>
                </div>
              </div>
            </div>

            {/* Point Coordinates, Prompt Input & Live Transcript Feed */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="rounded-xl bg-black/40 border border-white/10 p-5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Selected Target Point</span>
                  <span className="font-mono tabular-nums text-white">
                    X {point.x.toFixed(1)}% · Y {point.y.toFixed(1)}%
                  </span>
                </div>
                <p className="mt-2 text-xs text-zinc-500 leading-relaxed">
                  Click or tap anywhere on the image to move the pointer. When Voice Session
                  is active, speak naturally (e.g., &ldquo;Change this object to brushed
                  gold&rdquo;).
                </p>
              </div>

              <form onSubmit={handleManualEdit} className="space-y-3">
                <label
                  htmlFor="studio-instruction"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Or type an edit instruction for the pointed spot
                </label>
                <div className="flex gap-2">
                  <input
                    id="studio-instruction"
                    type="text"
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                    placeholder="e.g., Turn this pyramid into warm amber glass"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
                  />
                  <button
                    type="submit"
                    disabled={isEditing || !instruction.trim()}
                    aria-label="Apply edit with Nano Banana"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#09090B] hover:bg-zinc-200 disabled:opacity-40 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Apply</span>
                  </button>
                </div>
              </form>

              {lastEditNote && (
                <div className="rounded-xl bg-white/[0.06] border border-white/15 px-4 py-3 text-xs text-zinc-200">
                  {lastEditNote}
                </div>
              )}

              {editError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-xs text-red-200 leading-relaxed"
                >
                  {editError}
                </div>
              )}

              <div className="rounded-xl bg-black/40 border border-white/10 p-5 flex-1 min-h-[180px] flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-zinc-300">
                    Live Voice Transcript
                  </span>
                  <span className="text-xs text-zinc-500">
                    {liveConnected ? 'Listening' : 'Standby'}
                  </span>
                </div>

                {liveTranscripts.length === 0 ? (
                  <p className="text-xs text-zinc-500 my-auto leading-relaxed">
                    Start a Live Voice Session to talk directly with Gemini Live while
                    pointing at regions of the image, or type an instruction above to run
                    Nano Banana directly.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs overflow-y-auto max-h-44 pr-1">
                    {liveTranscripts.map((entry, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <span className="font-semibold text-zinc-400 mr-1.5">
                          {entry.role === 'user'
                            ? 'You:'
                            : entry.role === 'assistant'
                              ? 'Studio:'
                              : 'System:'}
                        </span>
                        <span className="text-zinc-200">{entry.text}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {liveConnected && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2 text-[11px] text-zinc-400">
                    <Send className="w-3 h-3" />
                    <span>Pointer updates stream automatically on click.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
