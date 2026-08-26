// visionService.js
// Responsible for calling the vision-capable AI and returning structured JSON.
// For V1 this is a stub that shows expected integration points.

import axios from 'axios';
import FormData from 'form-data';
import sharp from 'sharp';

const AI_API_KEY = process.env.AI_API_KEY;
const AI_API_URL = process.env.AI_API_URL || '';
const AI_PROVIDER = (process.env.AI_PROVIDER || '').toLowerCase();

function validateAnalysis(obj) {
  if (!obj || !Array.isArray(obj.items)) return false;
  for (const it of obj.items) {
    if (!it.name) return false;
    if (typeof it.quantity !== 'number' && typeof it.quantity !== 'undefined') return false;
    if (typeof it.estimatedWeightGrams !== 'number') return false;
    if (typeof it.confidence !== 'number') return false;
    // nutrition object required with numeric fields (Gemini-provided)
    if (!it.nutrition || typeof it.nutrition !== 'object') return false;
    const n = it.nutrition;
    if (typeof n.calories !== 'number') return false;
    if (typeof n.proteinGrams !== 'number') return false;
    if (typeof n.carbsGrams !== 'number') return false;
    if (typeof n.fatGrams !== 'number') return false;
    if (typeof n.fiberGrams !== 'number') return false;
    if (it.confidence < 0 || it.confidence > 1) return false;
  }
  return true;
}

function extractJsonString(s) {
  if (!s || typeof s !== 'string') return null;
  // Try to find the first JSON object in the string
  const jsonStart = s.indexOf('{');
  const jsonEnd = s.lastIndexOf('}');
  if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) return null;
  const candidate = s.slice(jsonStart, jsonEnd + 1);
  try { return JSON.parse(candidate); } catch (e) { return null; }
}
export async function analyzeImage(imageBuffer) {
  // If an AI endpoint is configured, send the image and expect structured JSON back.
  if (AI_API_URL && AI_API_KEY) {
    try {
      // Gemini-specific flow: send base64 image + strict prompt to return JSON only
      if (AI_PROVIDER === 'gemini') {
        // Convert/resize to JPEG using sharp to improve Gemini compatibility
        let processedBuffer;
        try {
          processedBuffer = await sharp(imageBuffer)
            .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 80 })
            .toBuffer();
        } catch (e) {
          console.error('Image processing failed, will send original buffer. error=', e?.message || e);
          processedBuffer = imageBuffer;
        }

        const b64 = processedBuffer.toString('base64');
        const mime = 'image/jpeg';
        console.info('Prepared image for Gemini', { bytes: processedBuffer.length, mimeType: mime });

        const prompt = `
You are a precise food recognition assistant.

Analyze the provided food image.

Identify all visible food items and estimate their portions.

For each detected item, provide estimated nutrition for the detected portion (NOT per 100g).

Return ONLY valid JSON using this exact schema:

{
  "mealName": "string",
  "items": [
    {
      "name": "string",
      "quantity": 1,
      "estimatedWeightGrams": 100,
      "nutrition": {
         "calories": 200,
         "proteinGrams": 8,
         "carbsGrams": 30,
         "fatGrams": 5,
         "fiberGrams": 2
      },
      "confidence": 0.9
    }
  ],
  "overallConfidence": 0.9
}

Rules:
- nutrition numbers must be for the detected portion (not per 100g)
- quantity must be numeric
- estimatedWeightGrams must be an integer
- confidence must be between 0 and 1
- Do not include explanations
- Return JSON only
`;

        const requestBody = {
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: mime,
                    data: b64
                  }
                },
                {
                  text: prompt
                }
              ]
            }
          ]
        };

        try {
          const res = await axios.post(AI_API_URL, requestBody, {
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': AI_API_KEY
            },
            timeout: 120_000
          });

          console.info('Gemini response received');

          const text =
            res.data?.candidates?.[0]?.content?.parts
              ?.map(part => part.text || '')
              .join('') || '';

          const candidate = extractJsonString(text);

          if (candidate && validateAnalysis(candidate)) return candidate;

          console.error('Gemini returned invalid JSON:', text);
        } catch (err) {
          const status = err.response?.status || err.code || 'UNKNOWN';
          const raw = err.response?.data || err.message || err;
          const sanitized = JSON.stringify(raw).split(AI_API_KEY || '').join('[REDACTED_API_KEY]');
          console.error('Vision AI request failed. status=', status, 'body=', sanitized);
        }
      } else {
        // Generic multipart/form-data flow for other providers
        const form = new FormData();
        form.append('file', imageBuffer, { filename: 'image.jpg' });
        form.append('model', process.env.AI_MODEL || 'vision-v1');

        const res = await axios.post(AI_API_URL, form, {
          headers: {
            ...form.getHeaders(),
            Authorization: `Bearer ${AI_API_KEY}`
          },
          timeout: 60_000
        });

        const data = res.data;
        if (validateAnalysis(data)) return data;
        if (typeof data === 'string') {
          try {
            const parsed = JSON.parse(data);
            if (validateAnalysis(parsed)) return parsed;
          } catch (e) {
            const extracted = extractJsonString(data);
            if (extracted && validateAnalysis(extracted)) return extracted;
          }
        }
      }
    } catch (err) {
      console.error('Vision AI call failed', err?.response?.data || err.message);
    }
  }

  // Fallback mocked response (useful for dev)
  return {
    mealName: 'Lunch',
    items: [
      {
        name: 'Chapati',
        quantity: 3,
        estimatedWeightGrams: 120,
        nutrition: { calories: 300, proteinGrams: 9.6, carbsGrams: 60, fatGrams: 3.6, fiberGrams: 3 },
        confidence: 0.9
      },
      {
        name: 'Dal',
        quantity: 1,
        estimatedWeightGrams: 180,
        nutrition: { calories: 209, proteinGrams: 16.2, carbsGrams: 36, fatGrams: 1.8, fiberGrams: 8 },
        confidence: 0.88
      },
      {
        name: 'Cooked Rice',
        quantity: 1,
        estimatedWeightGrams: 150,
        nutrition: { calories: 195, proteinGrams: 4.1, carbsGrams: 42, fatGrams: 0.5, fiberGrams: 1 },
        confidence: 0.86
      }
    ],
    overallConfidence: 0.88
  };
}
