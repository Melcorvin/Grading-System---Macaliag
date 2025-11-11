import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import toast, { Toaster } from "react-hot-toast";
import Layout from "../components/Layout";

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [instructor, setInstructor] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [time, setTime] = useState(new Date());
  
    useEffect(() => {
      const timer = setInterval(() => setTime(new Date()), 1000);
      return () => clearInterval(timer);
    }, []);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .order("id", { ascending: true});
      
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
    fetchSubjects();
  }, [fetchSubjects]);

  async function saveSubject() {
    const code = subjectCode.trim();
    const name = subjectName.trim();
    const inst = instructor.trim();

    if (!code || !name) {
      toast.error("Subject code and name are required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        subject_code: code,
        subject_name: name,
        instructor: inst || null,
      };

      if (editId) {
        const { error } = await supabase
          .from("subjects")
          .update(payload)
          .eq("id", editId);
        if (error) throw error;
        toast.success("Subject updated successfully!");
      } else {
        const { error } = await supabase.from("subjects").insert([payload]);
        if (error) throw error;
        toast.success("Subject added successfully!");
      }

      setSubjectCode("");
      setSubjectName("");
      setInstructor("");
      setEditId(null);
      setShowModal(false);
      await fetchSubjects();
    } catch (error) {
      toast.error(error.message || "Failed to save subject");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSubject(id) {
    if (!id) return;
    if (!window.confirm("Delete this subject? This action cannot be undone.")) return;

    try {
      const { error: delGradesErr } = await supabase.from("grades").delete().eq("subject_id", id);
      if (delGradesErr) throw delGradesErr;

      const { error } = await supabase.from("subjects").delete().eq("id", id);
      if (error) throw error;

      toast.success("Subject and related grades deleted successfully!");
      await fetchSubjects();
    } catch (error) {
      toast.error(error.message || "Failed to delete subject");
    }
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setShowModal(false);
    }
    if (showModal) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal]);

  function openAddModal() {
    setSubjectCode("");
    setSubjectName("");
    setInstructor("");
    setEditId(null);
    setShowModal(true);
  }

  function openEditModal(s) {
    setEditId(s.id);
    setSubjectCode(s.subject_code || "");
    setSubjectName(s.subject_name || "");
    setInstructor(s.instructor || "");
    setShowModal(true);
  }

  return (
    <Layout>
      <Toaster position="top-center" />

      {/* Enhanced Header Card */}
      <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl p-8 mb-8 shadow-2xl overflow-hidden group hover:border-purple-400/50 transition-all duration-500">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-cyan-400/30 rounded-tl-3xl"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-pink-400/30 rounded-br-3xl"></div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-500 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-2xl">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            </div>
            <div>
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 mb-2">
                SUBJECTS DATABASE
              </h1>
              <p className="text-gray-400 text-sm">Quantum curriculum organization system</p>
            </div>
          </div>
          <button
            onClick={openAddModal}
            className="relative group/btn px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 text-white font-black shadow-2xl shadow-purple-500/40 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 overflow-hidden"
          >
            <svg className="w-6 h-6 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
            </svg>
            <span className="relative z-10">ADD SUBJECT</span>
          </button>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-1000"></div>
            <div className="flex items-center gap-4"> </div>
                <div className="text-cyan-400 font-mono text-sm tabular-nums">
                  {time.toLocaleTimeString('en-US', { hour12: false })}
                </div>
      </div>

      {/* Enhanced Subjects Table Card */}
      <div className="relative bg-white/5 backdrop-blur-2xl border-2 border-purple-500/30 rounded-3xl overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
        
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="text-center">
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-purple-500 border-r-pink-500 rounded-full animate-spin"></div>
              </div>
              <p className="text-gray-400 text-lg font-bold">LOADING CURRICULUM...</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 border-b-2 border-purple-500/30">
                  <th className="px-8 py-5 text-left">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 bg-cyan-400 rounded-full"></div>
                      <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">ID</span>
                    </div>
                  </th>
                  <th className="px-8 py-5 text-left text-xs font-black text-purple-400 uppercase tracking-wider">Code</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-pink-400 uppercase tracking-wider">Subject Name</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-cyan-400 uppercase tracking-wider">Instructor</th>
                  <th className="px-8 py-5 text-left text-xs font-black text-purple-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {subjects.map((s) => (
                  <tr key={s.id} className="group hover:bg-gradient-to-r hover:from-purple-500/5 hover:to-pink-500/5 transition-all duration-300">
                    <td className="px-8 py-5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/30 flex items-center justify-center group-hover:scale-110 group-hover:border-cyan-400 transition-all">
                        <span className="text-cyan-400 text-sm font-black">{s.id}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="inline-flex items-center px-4 py-2 rounded-lg bg-purple-600/20 border-2 border-purple-500/30 group-hover:border-purple-400 transition-all">
                        <span className="text-purple-300 font-black text-sm">{s.subject_code}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="text-white font-bold text-lg">{s.subject_name}</div>
                    </td>
                    <td className="px-8 py-5">
                      {s.instructor ? (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                          <span className="text-gray-300 text-sm">{s.instructor}</span>
                        </div>
                      ) : (
                        <span className="text-gray-500 italic text-sm">Not assigned</span>
                      )}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEditModal(s)}
                          className="relative group/btn px-5 py-3 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border-2 border-blue-400/30 hover:border-blue-400 text-blue-300 text-xs font-black transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20 overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-700"></div>
                          <span className="relative">EDIT</span>
                        </button>
                        <button
                          onClick={() => deleteSubject(s.id)}
                          className="relative group/btn px-5 py-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 border-2 border-red-400/30 hover:border-red-400 text-red-300 text-xs font-black transition-all hover:scale-105 hover:shadow-lg hover:shadow-red-500/20 overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-700"></div>
                          <span className="relative">DELETE</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {subjects.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <div className="text-gray-500 text-lg font-bold">NO SUBJECTS IN SYSTEM</div>
                      <div className="text-gray-600 text-sm mt-2">Add your first subject to initialize curriculum</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enhanced Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
          onClick={() => {
            setShowModal(false);
            setEditId(null);
          }}
        >
          <div
            className="w-full max-w-2xl bg-gradient-to-br from-slate-900/98 via-purple-900/98 to-slate-900/98 border-2 border-purple-500/40 rounded-3xl p-10 shadow-2xl shadow-purple-500/20 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >   
            {/* Corner decorations */}
            <div className="absolute top-0 left-0 w-24 h-24 border-t-2 border-l-2 border-cyan-400/50 rounded-tl-3xl"></div>
            <div className="absolute top-0 right-0 w-24 h-24 border-t-2 border-r-2 border-purple-400/50 rounded-tr-3xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 border-b-2 border-l-2 border-purple-400/50 rounded-bl-3xl"></div>
            <div className="absolute bottom-0 right-0 w-24 h-24 border-b-2 border-r-2 border-cyan-400/50 rounded-br-3xl"></div>

            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                  {editId ? "EDIT" : "NEW"} SUBJECT
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSubjectCode("");
                    setSubjectName("");
                    setInstructor("");
                    setEditId(null);
                  }}
                  className="p-3 rounded-xl hover:bg-red-500/20 border-2 border-red-500/30 hover:border-red-400 text-red-400 transition-all hover:scale-110"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-black text-cyan-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1 h-4 bg-cyan-400"></div>
                    Subject Code
                  </label>
                  <input
                    type="text"
                    className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-cyan-500/30 focus:border-cyan-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-mono font-bold"
                    placeholder="e.g., CS101"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-black text-purple-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1 h-4 bg-purple-400"></div>
                    Subject Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-purple-500/30 focus:border-purple-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold"
                    placeholder="e.g., Introduction to Programming"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-black text-pink-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1 h-4 bg-pink-400"></div>
                    Instructor
                  </label>
                  <input
                    type="text"
                    className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-pink-500/30 focus:border-pink-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all font-bold"
                    placeholder="e.g., Prof. John Doe"
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-10 flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSubjectCode("");
                    setSubjectName("");
                    setInstructor("");
                    setEditId(null);
                  }}
                  className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border-2 border-gray-500/30 hover:border-gray-400 text-gray-300 font-black transition-all hover:scale-105"
                >
                  CANCEL
                </button>
                <button
                  onClick={saveSubject}
                  disabled={saving || !subjectCode.trim() || !subjectName.trim()}
                  className="relative group/save px-10 py-4 rounded-xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600 text-white font-black shadow-2xl shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/save:translate-x-[200%] transition-transform duration-1000"></div>
                  {saving ? (
                    <span className="relative flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      PROCESSING...
                    </span>
                  ) : (
                    <span className="relative">SAVE SUBJECT</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}