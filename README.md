# Resume Strength Signal

Task 2: Prototype or Model Creation using AI Type: Prototype or Model Creation · Work: Individual What You Have to Do Pick any one problem statement from the 10 below. Build a simple working prototype (a small web app or model) that uses an AI model. Keep it simple. A small app that works is better than a big app that doesn’t. You may use ChatGPT, Gemini or Claude to help you write code, but you must understand it and be able to explain it. Common Tools (for all problems) What Language Tool (pick one) Python (recommended) or HTML + JavaScript Web app / UI AI model Streamlit (easiest) or Gradio Google Gemini API (free key from aistudio.google.com) or Hugging Face models Code editor VS Code or Google Colab Streamlit Community Cloud or Hugging Face Spaces Free hosting (bonus) Basic setup (Python + Streamlit + Gemini): pip install streamlit google-genai pypdf streamlit run app.py                                                                             1. AI Resume Analyzer & ATS Score Checker Problem: Many companies use ATS (Applicant Tracking System) software to filter resumes. Students don’t know whether their resume matches the job they are applying for, so they get rejected without knowing why. Build: An app that checks a resume against a job description and tells the student how well it matches and what to improve. Input: Upload resume (PDF); paste the job description. Output: Match score out of 100; skills found that match the job; missing skills / keywords; 5 suggestions to improve the resume. Tools: Streamlit + Gemini API + pypdf (to read the PDF)

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://resume-strength-signal.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b3995105-3ad9-5702-b83f-b6b679dcd3a9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
