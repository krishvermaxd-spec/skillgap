# SkillGap

Find the skills your resume is missing for a job.

Upload your resume as a PDF, paste a job description (or just a role title), and SkillGap shows what matches, what is missing and how to improve.

**Live demo:** https://skillgap-eosin.vercel.app/

## Screenshots
![landing page](/resume-matcher/public/screenshots/landing-page.png)
![landing page](/resume-matcher/public/screenshots/result.png)

## Features

- Drag-and-drop PDF resume upload (up to 2 MB)
- PDF text extraction on the server
- Matched and missing skills
- Suggestions to improve the resume
- Estimated match score
- Friendly message when the AI is busy or too slow
- Emails and Indian mobile numbers are masked before text is sent to the AI

## Tech stack

- Next.js (App Router) and React
- Tailwind CSS
- Google Gemini API (`gemini-3.5-flash-lite`)
- unpdf for PDF text extraction
- React Bits for the animated title and background

## How it works

1. The browser sends the PDF and job description to `/api/match`.
2. The server extracts the text and masks contact details.
3. Gemini returns matched skills, missing skills and suggestions as structured JSON.
4. The server calculates the score: `matched / (matched + missing) × 100`.

If only a role title is given, the AI infers the skills usually expected for that role, so results may vary between tries.

## Run locally

```bash
git clone https://github.com/krishvermaxd-spec/skillgap.git
cd skillgap
npm install
```

Create a `.env.local` file in the project root:

```
GEMINI_API_KEY=your_key_here
```

Then start the app and open http://localhost:3000:

```bash
npm run dev
```

## Privacy

Resume text is sent to Google's Gemini API for analysis. The app does not save uploaded files or results. Masking is basic, so names, addresses and links may still be sent.

## Limitations

- Scanned (image-only) PDFs are not supported.
- The score is an estimate, not a real ATS result, and every skill counts equally.

## Future improvements

- Rate limiting
- Saved match history