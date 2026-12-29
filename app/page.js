"use client";
import { useState } from "react";
import TechText from '@/components/TechText';
import LetterGlitch from "@/components/LetterGlitch";

export default function Home() {
  const [file, setFile] = useState(null);
  const [job, setJob] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleMatch(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data_ = new FormData();
      data_.append("file", file);
      data_.append("job", job);
      const res = await fetch("/api/match", { method: "POST", body: data_ });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
    setLoading(false);
  }



  return (
    <>
      <main className="relative isolate min-h-screen bg-slate-950 text-slate-100 px-4 py-12">
        <div className="fixed inset-0 -z-10 opacity-20" >
          <LetterGlitch
            glitchColors={["#ffffff", "#3b82f6"]}
            glitchAmount={0.5}
            speed={1}
            flow={0.5}
            clickEffect="tear"
            baseColor="#ffffff"
            fontSize={14}
            spacing={0.6}
            density={0.9}
            baseOpacity={0.16}
            smooth
            edgeFade={0}
            centerFade={0}
            interactive
            cursorRadius={140}
            intro
            lightMode={false}
          />
        </div>
        <div className="max-w-5xl mx-auto">
          {/* <h1 className="sr-only">Resume Job Matcher</h1> */}
          <div style={{ width: "100%", height: "120px", position: "relative" }}>
            <TechText
              text="SKILL GAP"
              fontSize={56}
              fontWeight={600}
              accentColor="currentColor"
            />
          </div>

          <p className="text-center text-slate-400 mt-2">
            Find the skills your resume is missing for any job
          </p>

          <form onSubmit={handleMatch} className="mt-10">
            <div className="grid md:grid-cols-2 gap-4">
              <UploadBox file={file} setFile={setFile} />
              <Box label="Job description" value={job} onChange={setJob} />
            </div>
            <button
              disabled={loading || !file || !job.trim()}
              className="block cursor-pointer mx-auto mt-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 rounded-lg px-8 py-3 font-semibold"
            >
              {loading ? "Matching..." : "Match my resume"}
            </button>
          </form>

          {error && <p className="text-red-400 text-center mt-6">{error}</p>}

          {result && (
            <section
              ref={(el) => el?.scrollIntoView({ behavior: "smooth" })}
              className="mt-10 bg-slate-900 rounded-xl p-6"
            >
              <p className="text-slate-400">Estimated match</p>
              <p className="text-5xl font-bold">{result.score}%</p>
              <div className="h-2 bg-slate-800 rounded-full mt-3">
                <div
                  className="h-2 bg-indigo-500 rounded-full"
                  style={{ width: `${result.score}%` }}
                />
              </div>
              <h2 className="font-semibold mt-6 mb-2">Matched skills</h2>
              <div className="flex flex-wrap gap-2">
                {result.matched.map((skill) => (
                  <span key={skill} className="bg-green-900 rounded-full px-3 py-1 text-sm">
                    {skill}
                  </span>
                ))}
              </div>
              <h2 className="font-semibold mt-6 mb-2">Missing skills</h2>
              {result.missing.length === 0 && (
                <p className="text-slate-400">None found 🎉</p>
              )}
              <div className="flex flex-wrap gap-2">
                {result.missing.map((skill) => (
                  <span key={skill} className="bg-slate-800 rounded-full px-3 py-1 text-sm">
                    {skill}
                  </span>
                ))}
              </div>
              <h2 className="font-semibold mt-6 mb-2">Suggestions</h2>
              <ul className="list-disc pl-5 space-y-2 text-slate-300">
                {result.suggestions?.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

function Box({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Paste ${label.toLowerCase()} here`}
        className="w-full h-64 mt-2 bg-slate-900 border-2 border-dashed border-slate-700 rounded-xl p-4 focus:outline-none focus:border-indigo-500 scroll-smooth scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900"
      />
    </label>
  );
}
function UploadBox({ file, setFile }) {
  const [dragging, setDragging] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    setFile(e.dataTransfer.files[0] || null);
  }

  return (
    <div>
      <span className="font-medium">Your resume (PDF)</span>
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-2 h-64 flex flex-col items-center justify-center text-center p-4 rounded-xl border-2 border-dashed cursor-pointer transition ${dragging ? "border-indigo-400 bg-indigo-950" : "border-slate-700 bg-slate-900 hover:border-indigo-500"
          }`}
      >
        <span className="text-5xl">{file ? "✅" : "📄"}</span>
        <span className="mt-4 font-semibold break-all">
          {file ? file.name : "Drop your resume here"}
        </span>
        <span className="mt-1 text-sm text-slate-400">
          {file ? "Click to change file" : "or click to browse · PDF up to 2 MB"}
        </span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0] || null)}
          className="sr-only"
        />
      </label>
    </div>
  );
}