import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  FunctionDeclaration,
  Type,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'API key missing or invalid. Please select or check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429') || raw.includes('quota')) {
    return {
      status: 429,
      message:
        'Image editing with Nano Banana requires a billing-enabled API key or higher quota. You can select one in Settings > Secrets.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: `Requested Gemini model is unavailable: ${raw}`,
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to process Gemini request.',
  };
}

async function editImageWithNanoBanana(params: {
  imageBase64: string;
  mimeType: string;
  pointX: number;
  pointY: number;
  instruction: string;
}): Promise<{ imageUrl: string; modelNote: string }> {
  const ai = getGeminiClient();

  const horizontalPos =
    params.pointX < 33 ? 'left' : params.pointX > 66 ? 'right' : 'center';
  const verticalPos =
    params.pointY < 33 ? 'top' : params.pointY > 66 ? 'bottom' : 'middle';

  const spatialPrompt = [
    `Edit this image precisely at the pointed target location: x=${params.pointX.toFixed(1)}% from the left edge, y=${params.pointY.toFixed(1)}% from the top edge (roughly the ${verticalPos}-${horizontalPos} area).`,
    `User change instruction: "${params.instruction}".`,
    `Apply the requested change naturally to the subject or region at (${params.pointX.toFixed(1)}%, ${params.pointY.toFixed(1)}%) while preserving the surrounding lighting, perspective, and unedited parts of the image cleanly. Do not draw any crosshair, dot, or coordinate text onto the output image.`,
  ].join(' ');

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: params.imageBase64,
            mimeType: params.mimeType || 'image/jpeg',
          },
        },
        {
          text: spatialPrompt,
        },
      ],
    },
  });

  let imageUrl = '';
  let modelNote = '';

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      imageUrl = `data:${mime};base64,${part.inlineData.data}`;
    } else if (part.text) {
      modelNote += part.text;
    }
  }

  if (!imageUrl) {
    throw new Error(modelNote || 'Nano Banana returned no edited image.');
  }

  return { imageUrl, modelNote: modelNote.trim() };
}

const editPointedRegionDeclaration: FunctionDeclaration = {
  name: 'edit_pointed_region',
  description:
    'Edits the current image at the coordinates the user pointed to using Nano Banana image editing. Call this whenever the user asks to change, replace, recolor, add, or remove something on the picture.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      instruction: {
        type: Type.STRING,
        description:
          'Clear, specific visual edit instruction describing what to change at the pointed location on the image.',
      },
      targetDescription: {
        type: Type.STRING,
        description: 'Brief label of the pointed object or region being modified.',
      },
    },
    required: ['instruction'],
  },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      hasContactWebhook: Boolean(process.env.CONTACT_WEBHOOK_URL),
    });
  });

  app.post('/api/studio/edit-image', async (req, res) => {
    try {
      const { imageBase64, mimeType, pointX, pointY, instruction } = req.body ?? {};
      if (!imageBase64 || typeof instruction !== 'string' || !instruction.trim()) {
        res.status(400).json({ error: 'Please provide an image and an edit instruction.' });
        return;
      }

      const x = typeof pointX === 'number' ? Math.max(0, Math.min(100, pointX)) : 50;
      const y = typeof pointY === 'number' ? Math.max(0, Math.min(100, pointY)) : 50;

      const result = await editImageWithNanoBanana({
        imageBase64,
        mimeType: typeof mimeType === 'string' ? mimeType : 'image/jpeg',
        pointX: x,
        pointY: y,
        instruction: instruction.trim(),
      });

      res.json({
        imageUrl: result.imageUrl,
        modelNote: result.modelNote,
        appliedAt: { x, y },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/contact', async (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof subject !== 'string' ||
      !subject.trim() ||
      typeof message !== 'string' ||
      !message.trim()
    ) {
      res.status(400).json({ ok: false, error: 'All form fields are required.' });
      return;
    }

    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    if (!webhookUrl) {
      const mailtoSubject = encodeURIComponent(`[BIRAT Portfolio] ${subject.trim()}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
      );
      res.status(501).json({
        ok: false,
        configured: false,
        error:
          'Direct email delivery backend is not configured (CONTACT_WEBHOOK_URL is unset). Use your email client via the mailto fallback below.',
        mailtoUrl: `mailto:biratbaidy67@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`,
      });
      return;
    }

    try {
      const forwardRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          recipient: 'biratbaidy67@gmail.com',
        }),
      });

      if (!forwardRes.ok) {
        res.status(502).json({
          ok: false,
          configured: true,
          error: `Configured contact webhook returned status ${forwardRes.status}.`,
        });
        return;
      }

      res.json({ ok: true, configured: true });
    } catch (err) {
      res.status(502).json({
        ok: false,
        configured: true,
        error: err instanceof Error ? err.message : 'Failed to forward message to webhook.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/api/live' });

  wss.on('connection', async (clientWs: WebSocket) => {
    let latestImage: { data: string; mimeType: string } | null = null;
    let latestPoint = { x: 50, y: 50 };
    let lastFrameSentAt = 0;

    let session: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;

    const sendToClient = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      const ai = getGeminiClient();

      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          tools: [{ functionDeclarations: [editPointedRegionDeclaration] }],
          systemInstruction:
            'You are the interactive Point-and-Speak creative studio assistant inside Birat Sukla Baidya’s portfolio (BIRAT). ' +
            'The user shows you a picture, points at specific coordinates (x%, y%), and tells you how to change that part of the picture. ' +
            'Whenever the user asks to modify, recolor, replace, add, or remove something on the image, immediately call the `edit_pointed_region` tool with a clear instruction referencing what they want changed. ' +
            'Keep spoken replies concise, helpful, and natural.',
        },
        callbacks: {
          onopen: () => {
            sendToClient({ type: 'ready' });
          },
          onmessage: async (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendToClient({
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              sendToClient({
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }
            if (content?.interrupted) {
              sendToClient({ type: 'interrupted' });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendToClient({ type: 'audio', data: part.inlineData.data });
              }
            }

            const calls = message.toolCall?.functionCalls ?? [];
            for (const call of calls) {
              if (call.name === 'edit_pointed_region') {
                const args = (call.args ?? {}) as {
                  instruction?: string;
                  targetDescription?: string;
                };
                const instruction =
                  args.instruction?.trim() || 'Enhance the pointed region cleanly.';

                sendToClient({
                  type: 'editStarted',
                  instruction,
                  point: latestPoint,
                });

                if (!latestImage) {
                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          error: 'No image is currently loaded on the canvas.',
                        },
                      },
                    ],
                  });
                  sendToClient({
                    type: 'editError',
                    error: 'Select or upload an image on the canvas first.',
                  });
                  continue;
                }

                try {
                  const edited = await editImageWithNanoBanana({
                    imageBase64: latestImage.data,
                    mimeType: latestImage.mimeType,
                    pointX: latestPoint.x,
                    pointY: latestPoint.y,
                    instruction,
                  });

                  const match = /^data:([^;]+);base64,(.+)$/.exec(edited.imageUrl);
                  if (match) {
                    latestImage = { mimeType: match[1], data: match[2] };
                  }

                  sendToClient({
                    type: 'editedImage',
                    imageUrl: edited.imageUrl,
                    instruction,
                    point: latestPoint,
                    modelNote: edited.modelNote,
                  });

                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          result: `Applied edit "${instruction}" at (${latestPoint.x.toFixed(0)}%, ${latestPoint.y.toFixed(0)}%).`,
                        },
                      },
                    ],
                  });
                } catch (editErr) {
                  const formatted = formatGeminiError(editErr);
                  sendToClient({ type: 'editError', error: formatted.message });
                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: { error: formatted.message },
                      },
                    ],
                  });
                }
              }
            }
          },
          onerror: (err: unknown) => {
            const formatted = formatGeminiError(err);
            sendToClient({ type: 'error', error: formatted.message });
          },
          onclose: () => {
            sendToClient({ type: 'closed' });
          },
        },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      sendToClient({ type: 'error', error: formatted.message });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          mimeType?: string;
          x?: number;
          y?: number;
          text?: string;
        };

        if (msg.type === 'audio' && msg.data) {
          session.sendRealtimeInput({
            audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.type === 'image' && msg.data) {
          const mimeType = msg.mimeType || 'image/jpeg';
          latestImage = { data: msg.data, mimeType };
          const now = Date.now();
          if (now - lastFrameSentAt >= 1000) {
            lastFrameSentAt = now;
            session.sendRealtimeInput({
              video: { data: msg.data, mimeType: 'image/jpeg' },
            });
          }
        } else if (
          msg.type === 'point' &&
          typeof msg.x === 'number' &&
          typeof msg.y === 'number'
        ) {
          latestPoint = {
            x: Math.max(0, Math.min(100, msg.x)),
            y: Math.max(0, Math.min(100, msg.y)),
          };
          session.sendRealtimeInput({
            text: `[Pointer update: user pointed on the picture at x=${latestPoint.x.toFixed(1)}%, y=${latestPoint.y.toFixed(1)}%.]`,
          });
        } else if (msg.type === 'text' && msg.text) {
          session.sendRealtimeInput({ text: msg.text });
        }
      } catch {
        // Ignore malformed client frame
      }
    });

    clientWs.on('close', () => {
      try {
        session?.close();
      } catch {
        // Ignore close error
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`BIRAT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BIRAT server:', err);
  process.exit(1);
});
