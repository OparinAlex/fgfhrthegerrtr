import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { encode, decode, decodeAudioData } from '../utils/audio';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const END_OF_TURN_DELAY = 1000; // 1 second

export function useLiveConversation(
  systemInstruction: string | null,
  onTurnComplete: (user: string, ai: string) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState({ user: '', ai: '' });
  const sessionPromiseRef = useRef<ReturnType<typeof ai.live.connect> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const currentInputTranscription = useRef('');
  const currentOutputTranscription = useRef('');
  
  const nextStartTimeRef = useRef(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const endOfTurnTimerRef = useRef<NodeJS.Timeout | null>(null);

  const stopAudioPlayback = useCallback(() => {
    if (outputAudioContextRef.current) {
        audioSourcesRef.current.forEach(source => {
            try {
                source.stop();
            } catch (e) {
                // Ignore errors from stopping already stopped sources
            }
        });
        audioSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }
  }, []);

  const stopConversation = useCallback(async (closeSession = true) => {
    if (!isListening && !sessionPromiseRef.current) return;
    setIsListening(false);
    
    if (endOfTurnTimerRef.current) {
      clearTimeout(endOfTurnTimerRef.current);
      endOfTurnTimerRef.current = null;
    }

    if (scriptProcessorRef.current) {
        scriptProcessorRef.current.onaudioprocess = null;
        scriptProcessorRef.current.disconnect();
        scriptProcessorRef.current = null;
    }
    if (mediaStreamSourceRef.current) {
        mediaStreamSourceRef.current.disconnect();
        mediaStreamSourceRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
        await inputAudioContextRef.current.close().catch(console.error);
        inputAudioContextRef.current = null;
    }
    
    stopAudioPlayback();

    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
        await outputAudioContextRef.current.close().catch(console.error);
        outputAudioContextRef.current = null;
    }

    if (closeSession && sessionPromiseRef.current) {
        try {
            const session = await sessionPromiseRef.current;
            session.close();
        } catch (e) {
            console.error("Error closing session:", e);
        }
    }
    sessionPromiseRef.current = null;
  }, [isListening, stopAudioPlayback]);

  const startConversation = useCallback(async () => {
    if (isListening || !systemInstruction) return;

    setIsListening(true);
    setTranscript({ user: '', ai: '' });
    currentInputTranscription.current = '';
    currentOutputTranscription.current = '';
    
    try {
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const outputNode = outputAudioContextRef.current.createGain();
        outputNode.connect(outputAudioContextRef.current.destination);

        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

        sessionPromiseRef.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } },
                },
                systemInstruction: systemInstruction,
                inputAudioTranscription: {},
                outputAudioTranscription: {},
            },
            callbacks: {
                onopen: () => {
                    if (!inputAudioContextRef.current || !streamRef.current) return;

                    mediaStreamSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
                    scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                    
                    scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                        if (endOfTurnTimerRef.current) {
                            clearTimeout(endOfTurnTimerRef.current);
                        }

                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        
                        const l = inputData.length;
                        const int16 = new Int16Array(l);
                        for (let i = 0; i < l; i++) {
                            int16[i] = inputData[i] * 32768;
                        }

                        const pcmBlob: Blob = {
                            data: encode(new Uint8Array(int16.buffer)),
                            mimeType: 'audio/pcm;rate=16000',
                        };
                        
                        sessionPromiseRef.current?.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });

                        endOfTurnTimerRef.current = setTimeout(() => {
                           sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({}); // Signal end of turn
                           });
                        }, END_OF_TURN_DELAY);
                    };

                    mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                    scriptProcessorRef.current.connect(inputAudioContextRef.current.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    if (message.serverContent?.inputTranscription) {
                        currentInputTranscription.current += message.serverContent.inputTranscription.text;
                        setTranscript(prev => ({ ...prev, user: currentInputTranscription.current }));
                    }
                    if (message.serverContent?.outputTranscription) {
                        currentOutputTranscription.current += message.serverContent.outputTranscription.text;
                        setTranscript(prev => ({ ...prev, ai: currentOutputTranscription.current }));
                    }

                    if (message.serverContent?.turnComplete) {
                        const fullInput = currentInputTranscription.current.trim();
                        const fullOutput = currentOutputTranscription.current.trim();
                        if (fullInput || fullOutput) {
                            onTurnComplete(fullInput, fullOutput);
                        }
                        currentInputTranscription.current = '';
                        currentOutputTranscription.current = '';
                        setTranscript({ user: '', ai: '' });
                    }

                    const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (base64EncodedAudioString && outputAudioContextRef.current) {
                        nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current.currentTime);
                        const audioBuffer = await decodeAudioData(
                            decode(base64EncodedAudioString),
                            outputAudioContextRef.current,
                            24000,
                            1
                        );
                        const source = outputAudioContextRef.current.createBufferSource();
                        source.buffer = audioBuffer;
                        source.connect(outputNode);
                        source.addEventListener('ended', () => {
                            audioSourcesRef.current.delete(source);
                        });
                        source.start(nextStartTimeRef.current);
                        nextStartTimeRef.current += audioBuffer.duration;
                        audioSourcesRef.current.add(source);
                    }

                    if (message.serverContent?.interrupted) {
                        stopAudioPlayback();
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Live session error:', e);
                    stopConversation();
                },
                onclose: () => {
                    stopConversation(false);
                },
            },
        });
    } catch (error) {
        console.error("Error starting conversation:", error);
        await stopConversation();
    }
  }, [isListening, onTurnComplete, stopConversation, stopAudioPlayback, systemInstruction]);

  useEffect(() => {
    return () => {
      stopConversation();
    };
  }, [stopConversation]);

  const toggleConversation = () => {
    if (isListening) {
      stopConversation();
    } else {
      startConversation();
    }
  };

  return { isListening, transcript, toggleConversation };
}