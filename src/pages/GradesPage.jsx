import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { studentsAnalyzer } from "../lib/ai";
import toast, { Toaster } from "react-hot-toast";
import Layout from "../components/Layout";
import { PDFDownloadLink } from '@react-pdf/renderer';
import { GradeReport } from '../pdfTemplates/StudentReportDocument';

export default function Grades() {
  const [aiReportText, setAiReportText] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .order("id", { ascending: true });
      if (error) throw error;
      setSubjects(data || []);
    } catch (error) {
      toast.error("Failed to load subjects");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  function computeAverages(studentsList, gradesList) {
    const rows = (studentsList || []).map((s) => {
      const g = (gradesList || []).find((x) => Number(x.student_id) === Number(s.id)) || {};
      const vals = ["prelim", "midterm", "semifinal", "final"]
        .map((k) => {
          const v = g[k];
          if (v === "" || v === null || v === undefined) return null;
          const n = Number(v);
          return Number.isFinite(n) ? n : null;
        })
        .filter((v) => v !== null);
      const average = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      return {
        student_id: s.id,
        student_number: s.student_number ?? null,
        name: [s.first_name, s.last_name].filter(Boolean).join(" ") || null,
        average,
      };
    });
    const validAverages = rows.map((r) => r.average).filter((a) => a !== null);
    const classAvg = validAverages.length
      ? validAverages.reduce((a, b) => a + b, 0) / validAverages.length
      : null;
    return { rows, classAvg };
  }

  async function selectSubject(id) {
    if (!id) return;
    setSubjectId(id);
    setLoading(true);
    setAiReportText("");
    setShowReport(false);

    try {
      const { data: studentsData, error: studentsError } = await supabase
        .from("students")
        .select("*")
        .order("id", { ascending: true });
      if (studentsError) throw studentsError;

      const { data: gradesData, error: gradesError } = await supabase
        .from("grades")
        .select("*")
        .eq("subject_id", Number(id));
      if (gradesError) throw gradesError;

      setStudents(studentsData || []);
      const built = (studentsData || []).map((s) => {
        const existing = (gradesData || []).find((g) => Number(g.student_id) === Number(s.id));
        return {
          student_id: s.id,
          prelim: existing?.prelim ?? "",
          midterm: existing?.midterm ?? "",
          semifinal: existing?.semifinal ?? "",
          final: existing?.final ?? "",
        };
      });
      setGrades(built);
      toast.success("Subject loaded successfully");
    } catch (error) {
      toast.error("Failed to load subject data");
      setStudents([]);
      setGrades([]);
    } finally {
      setLoading(false);
    }
  }

  async function saveGrades() {
    if (!subjectId) {
      toast.error("Please select a subject first");
      return;
    }

    setSaving(true);
    const loadingToast = toast.loading("Saving grades...");

    try {
      const rowsToSave = grades.filter(
        (g) =>
          g.prelim !== "" ||
          g.midterm !== "" ||
          g.semifinal !== "" ||
          g.final !== ""
      );

      if (rowsToSave.length === 0) {
        toast.dismiss(loadingToast);
        toast.error("No grades to save");
        setSaving(false);
        return;
      }

      for (const g of rowsToSave) {
        const payload = {
          subject_id: Number(subjectId),
          student_id: Number(g.student_id),
          prelim: g.prelim === "" ? null : Number(g.prelim),
          midterm: g.midterm === "" ? null : Number(g.midterm),
          semifinal: g.semifinal === "" ? null : Number(g.semifinal),
          final: g.final === "" ? null : Number(g.final),
        };

        const { data: updated, error: updateError } = await supabase
          .from("grades")
          .update(payload)
          .match({
            subject_id: payload.subject_id,
            student_id: payload.student_id,
          })
          .select();

        if (updateError) throw updateError;

        if (!updated || updated.length === 0) {
          const { error: insertError } = await supabase.from("grades").insert(payload);
          if (insertError) throw insertError;
        }
      }

      toast.dismiss(loadingToast);
      toast.success(`Saved grades for ${rowsToSave.length} student${rowsToSave.length > 1 ? "s" : ""}!`);
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.message || "Failed to save grades");
    } finally {
      setSaving(false);
    }
  }

  function buildFallbackSummary(subjectLabel, rows, classAvg, passed, failed) {
    const lines = [];
    lines.push(`Subject: ${subjectLabel}`);
    lines.push(`Class Average: ${classAvg === null ? "—" : Number(classAvg).toFixed(2)}`);
    lines.push("");
    lines.push(`Passed (${passed.length}):`);
    if (passed.length) {
      passed.forEach((r) =>
        lines.push(
          `• ${r.student_number ?? r.student_id} — ${r.name ?? "Unknown"} | AVG: ${
            r.average !== null ? Number(r.average).toFixed(2) : "—"
          }`
        )
      );
    } else lines.push("None");
    lines.push("");
    lines.push(`Failed (${failed.length}):`);
    if (failed.length) {
      failed.forEach((r) =>
        lines.push(
          `• ${r.student_number ?? r.student_id} — ${r.name ?? "Unknown"} | AVG: ${
            r.average !== null ? Number(r.average).toFixed(2) : "—"
          }`
        )
      );
    } else lines.push("None");
    return lines.join("\n");
  }

  async function handleAIReport() {
    if (!subjectId) {
      toast.error("Please select a subject first");
      return;
    }

    setAiLoading(true);
    const loadingToast = toast.loading("Generating AI analysis...");

    try {
      const { rows, classAvg } = computeAverages(students, grades);
      const gradedRows = rows.filter((r) => r.average !== null);
      if (gradedRows.length === 0) {
        toast.dismiss(loadingToast);
        toast.error("No graded entries for this subject yet");
        setAiLoading(false);
        return;
      }

      const anyAbove20 = gradedRows.some((r) => r.average > 20);
      const allBetween1and5 = gradedRows.every((r) => r.average >= 1 && r.average <= 5);

      let passed = [];
      let failed = [];
      if (allBetween1and5 && !anyAbove20) {
        passed = gradedRows.filter((r) => r.average >= 1 && r.average <= 3);
        failed = gradedRows.filter((r) => r.average > 3 && r.average <= 5);
      } else {
        const PASS_THRESHOLD = 75;
        passed = gradedRows.filter((r) => r.average >= PASS_THRESHOLD);
        failed = gradedRows.filter((r) => r.average < PASS_THRESHOLD);
      }

      let aiText = null;
      try {
        const res = await studentsAnalyzer(subjectId, {
          students: rows,
          classAverage: classAvg,
          passedCount: passed.length,
          failedCount: failed.length,
        });
        aiText = res?.analysis ?? null;
      } catch (err) {
        console.warn("studentsAnalyzer failed:", err);
      }

      const subjectLabel =
        subjects.find((s) => String(s.id) === String(subjectId))?.subject_name ??
        `Subject ${subjectId}`;
      const fallback = buildFallbackSummary(subjectLabel, rows, classAvg, passed, failed);
      setAiReportText(aiText ? `AI Analysis:\n\n${aiText}\n\n${fallback}` : fallback);
      setShowReport(true);

      toast.dismiss(loadingToast);
      toast.success("Done Generating AI analysis...");
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.message || "Error");
    } finally {
      setAiLoading(false);
    }
  }

  const computedAverages = computeAverages(students, grades);
  const perStudentRows = computedAverages.rows;

  return (
    <Layout>
      <Toaster position="top-center" />
      
      {/* Enhanced Header */}
      <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl p-8 mb-8 shadow-2xl overflow-hidden group hover:border-purple-400/50 transition-all duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-cyan-400/30 rounded-tl-3xl"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-pink-400/30 rounded-br-3xl"></div>
        
        <div className="relative">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 mb-2">
            GRADE MANAGEMENT
          </h1>
          <p className="text-gray-400 text-sm">
            AI-powered performance tracking and analytics matrix
          </p>
        </div>
      </div>

      {/* Subject Selector */}
      <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl p-8 mb-8 shadow-2xl">
        <label className="block text-sm font-black text-cyan-400 mb-4 uppercase tracking-wider flex items-center gap-2">
          <div className="w-1 h-4 bg-cyan-400"></div>
          Select Subject
        </label>
        <select
          className="w-full max-w-2xl px-6 py-4 rounded-xl bg-black/40 border-2 border-purple-500/30 focus:border-purple-400 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold"
          value={subjectId}
          onChange={(e) => selectSubject(e.target.value)}
          disabled={loading}
        >
          <option value="" className="bg-slate-800">
            Select a subject...
          </option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id} className="bg-slate-800">
              {s.subject_code
                ? `${s.subject_code} — ${s.subject_name || ""}`
                : s.subject_name || String(s.id)}
            </option>
          ))}
        </select>
      </div>

      {subjectId && (
        <>
          {loading ? (
            <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl p-32 shadow-2xl text-center">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-purple-500 border-r-pink-500 rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-400 text-lg font-bold">LOADING GRADE MATRIX...</p>
            </div>
          ) : (
            <>
              {/* Enhanced Grades Table */}
              <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl overflow-hidden shadow-2xl mb-8">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 border-b-2 border-purple-500/30">
                        <th className="px-6 py-4 text-left text-xs font-black text-cyan-400 uppercase tracking-wider">Student #</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-purple-400 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-pink-400 uppercase tracking-wider">Prelim</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-cyan-400 uppercase tracking-wider">Midterm</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-purple-400 uppercase tracking-wider">Semifinal</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-pink-400 uppercase tracking-wider">Final</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-emerald-400 uppercase tracking-wider">Average</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-500/10">
                      {students.map((s, i) => (
                        <tr key={s.id} className="group hover:bg-gradient-to-r hover:from-purple-500/5 hover:to-pink-500/5 transition-all duration-300">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                              <span className="text-gray-300 font-mono text-sm font-bold">
                                {s.student_number ?? s.id}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-white font-bold">
                            {[s.first_name, s.last_name].filter(Boolean).join(" ") || "—"}
                          </td>
                          {["prelim", "midterm", "semifinal", "final"].map((f) => (
                            <td key={f} className="px-6 py-4">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                className="w-24 px-4 py-3 rounded-lg bg-black/40 border-2 border-purple-500/20 focus:border-purple-400 text-white text-sm font-bold focus:ring-2 focus:ring-purple-500/50 transition-all"
                                value={grades[i]?.[f] ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setGrades((prev) => {
                                    const copy = [...prev];
                                    copy[i] = { ...copy[i], [f]: val };
                                    return copy;
                                  });
                                }}
                              />
                            </td>
                          ))}
                          <td className="px-6 py-4">
                            {perStudentRows[i]?.average !== null ? (
                              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border-2 border-emerald-500/30">
                                <span className="text-emerald-300 text-sm font-black">
                                  {perStudentRows[i].average.toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-gray-500 text-sm">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl p-6 shadow-2xl mb-8">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    onClick={saveGrades}
                    disabled={saving || students.length === 0}
                    className="relative group/btn px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-blue-600 hover:from-blue-700 hover:via-blue-800 hover:to-blue-700 text-white font-black shadow-2xl shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-1000"></div>
                    <span className="relative">{saving ? "SAVING..." : "SAVE GRADES"}</span>
                  </button>

                  <button
                    onClick={handleAIReport}
                    disabled={aiLoading || students.length === 0}
                    className="relative group/btn px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 text-white font-black shadow-2xl shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-1000"></div>
                    <span className="relative">{aiLoading ? "GENERATING..." : "GENERATE AI ANALYSIS"}</span>
                  </button>
                </div>
              </div>

              {/* AI Report Display */}
              {showReport && aiReportText && (
                <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl p-8 shadow-2xl overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
                  
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-xl blur-lg opacity-75 animate-pulse"></div>
                        <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                          <span className="text-2xl">🤖</span>
                        </div>
                      </div>
                      <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                        AI REPORT PREVIEW
                      </h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <PDFDownloadLink
                        document={
                          <GradeReport 
                            subject={subjects.find(s => String(s.id) === String(subjectId))}
                            students={students.map((s, i) => ({
                              ...s,
                              ...grades[i],
                            }))}
                            report={{
                              summary: aiReportText,
                            }}
                          />
                        }
                        fileName={`grade-report-${subjectId}.pdf`}
                        className="relative group/pdf px-6 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 text-white font-black shadow-lg transition-all hover:scale-105 overflow-hidden"
                      >
                        {({ loading }) => (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/pdf:translate-x-[200%] transition-transform duration-1000"></div>
                            <span className="relative">{loading ? 'PREPARING...' : 'DOWNLOAD PDF'}</span>
                          </>
                        )}
                      </PDFDownloadLink>

                      <button 
                        onClick={() => setShowReport(false)} 
                        className="p-3 rounded-xl hover:bg-red-500/20 border-2 border-red-500/30 hover:border-red-400 text-red-400 transition-all hover:scale-110"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5 rounded-2xl"></div>
                    <pre className="relative whitespace-pre-wrap bg-black/40 p-6 rounded-2xl text-sm text-gray-200 border-2 border-purple-500/20 max-h-[500px] overflow-y-auto font-mono leading-relaxed">
                      {aiReportText}
                    </pre>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </Layout>
  );
}