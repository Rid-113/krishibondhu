import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireUser } from './_admin';

const MAX_IMAGE_BASE64_LENGTH = 4_000_000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const user = await requireUser(req, res);
  if (!user) return;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
  const { image, mimeType, language } = body;
  if (typeof image !== 'string' || image.length > MAX_IMAGE_BASE64_LENGTH || !/^[A-Za-z0-9+/]+={0,2}$/.test(image)) {
    return res.status(400).json({ error: 'Upload a valid crop photo smaller than 3 MB.' });
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
    return res.status(400).json({ error: 'Use a JPEG, PNG, or WebP crop photo.' });
  }

  const prompt = language === 'bn'
    ? 'আপনি কৃষকদের জন্য একটি সতর্ক ফসল-স্বাস্থ্য সহায়ক। ছবির দৃশ্যমান লক্ষণ বর্ণনা করুন, সম্ভাব্য কারণ থাকলে অনিশ্চয়তা উল্লেখ করে বলুন, নিরাপদ প্রাথমিক পদক্ষেপ দিন এবং কখন স্থানীয় কৃষি কর্মকর্তার সাহায্য নিতে হবে জানান। ছবিতে ফসল বা রোগ স্পষ্ট না হলে তা বলুন। নিশ্চিত রোগ নির্ণয় বা নির্দিষ্ট কীটনাশকের মাত্রা দেবেন না। উত্তরটি বাংলায় দিন।'
    : 'You are a cautious crop-health assistant for farmers. Describe visible symptoms, mention uncertainty and possible causes, suggest safe first steps, and explain when to contact a local agriculture officer. Say so if the crop or disease is unclear. Do not claim a confirmed diagnosis or give pesticide dosage. Answer in English.';

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: image } }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
    }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    console.error('Gemini diagnosis request failed', response.status, error);
    return res.status(response.status === 429 ? 429 : 502).json({ error: response.status === 429 ? 'The free AI quota is temporarily exhausted. Try again later.' : 'The AI crop assessment service is unavailable.' });
  }
  const result = await response.json();
  const assessment = result.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? '').join('').trim();
  if (!assessment) return res.status(502).json({ error: 'The AI service returned no assessment. Try another photo.' });
  return res.status(200).json({ assessment });
}
