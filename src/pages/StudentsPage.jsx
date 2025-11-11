// filepath: c:\Users\ACER\Downloads\Melcorvin\student-ai-app-macaliag\src\pages\StudentsPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import toast, { Toaster } from "react-hot-toast";
import Layout from "../components/Layout";


export default function Students() {
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [studentNumber, setStudentNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [course, setCourse] = useState("");
  const [yearLevel, setYearLevel] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("")
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("id", { ascending: true });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      toast.error("Failed to load students");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Save (create or update) student
  async function saveStudent() {
    const sn = studentNumber.trim();
    const fn = firstName.trim();
    const ln = lastName.trim();
    const cr = course.trim();
    const yl = yearLevel.trim();

    // require at least a student number or a name when creating
    if (editId === null || editId === undefined) {
      if (!sn && !fn && !ln) {
        toast.error("Provide a student number or name");
        return;
      }
    }

    setSaving(true);
    try {
      // normalize year level to integer or null to avoid sending empty string to bigint
      let yearValue = null;
      if (yl !== "") {
        const parsed = parseInt(yl, 10);
        if (Number.isNaN(parsed)) {
          toast.error("Year level must be a number");
          setSaving(false);
          return;
        }
        yearValue = parsed;
      }

      const payload = {
        student_number: sn || null,
        first_name: fn || null,
        last_name: ln || null,
        course: cr || null,
        year_level: yearValue,
      };

      if (editId !== null && editId !== undefined) {
        // update existing and return single record
        const { data, error } = await supabase
          .from("students")
          .update(payload)
          .eq("id", editId)
          .select()
          .single();

        if (error) throw error;

        // update local list
        setStudents((prev) => prev.map((p) => (p.id === data.id ? { ...p, ...data } : p)));
        toast.success("Student updated successfully!");
      } else {
        // prevent duplicate student_number when provided
        if (sn) {
          const { data: existing, error: checkErr } = await supabase
            .from("students")
            .select("id")
            .eq("student_number", sn)
            .maybeSingle();
          if (checkErr) throw checkErr;
          if (existing) {
            toast.error("Student number already exists");
            setSaving(false);
            return;
          }
        }

        // insert new and get single record back
        const { data, error } = await supabase
          .from("students")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;

        // prepend to local list
        setStudents((prev) => [data, ...prev]);
        toast.success("Student added successfully!");
      }

      // reset and close modal
      setStudentNumber("");
      setFirstName("");
      setLastName("");
      setCourse("");
      setYearLevel("");
      setEditId(null);
      setShowModal(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to save student");
    } finally {
      setSaving(false);
    }
  }

  // delete student (and related grades) with refresh
  const deleteStudent = useCallback(
    async (id) => {
      if (!id) return;
      if (!window.confirm("Delete this student? This action cannot be undone.")) return;

      try {
        // delete grades referencing this student first to avoid FK issues
        const { error: delGradesErr } = await supabase.from("grades").delete().eq("student_id", id);
        if (delGradesErr) throw delGradesErr;

        const { error } = await supabase.from("students").delete().eq("id", id);
        if (error) throw error;

        // refresh list
        await fetchStudents();
        toast.success("Student deleted successfully!");
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Failed to delete student");
      }
    },
    [fetchStudents]
  );

  // open modal for editing, populate fields
  const openEditModal = useCallback((s) => {
    if (!s) return;
    setEditId(s.id);
    // correctly populate fields (was using `&& ""` which cleared values)
    setStudentNumber(s.student_number ?? "");
    setFirstName(s.first_name ?? "");
    setLastName(s.last_name ?? "");
    setCourse(s.course ?? "");
    // store year as string so input shows it; saveStudent will normalize to integer/null
    setYearLevel(
      s.year_level !== null && s.year_level !== undefined ? String(s.year_level) : ""
    );
    setShowModal(true);
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        setShowModal(false);
        setEditId(null);
      }
    }
    if (showModal) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal]);

  function openAddModal() {
    setStudentNumber("");
    setFirstName("");
    setLastName("");
    setCourse("");
    setYearLevel("");
    setEditId(null);
    setShowModal(true);
  }

  const filteredStudents = students.filter(s => 
    s.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.student_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.course?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <Toaster position="top-center" />
      {/* Advanced Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0a0a0a_1px,transparent_1px),linear-gradient(to_bottom,#0a0a0a_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-32 h-32 border-t-2 border-l-2 border-purple-500/30"></div>
        <div className="absolute top-0 right-0 w-32 h-32 border-t-2 border-r-2 border-cyan-500/30"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 border-b-2 border-l-2 border-cyan-500/30"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-2 border-r-2 border-purple-500/30"></div>
      </div>

      <div className="relative z-10">
        {/* Enhanced Header */}
        <div className="border-b border-purple-500/20 bg-black/60 backdrop-blur-xl shadow-2xl">
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl blur-lg opacity-75"></div>
                  <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 mb-1">
                    STUDENTS DATABASE
                  </h1>
                  <p className="text-gray-400 text-sm">Search  student management system</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-cyan-400 font-mono text-sm tabular-nums">
                  {time.toLocaleTimeString('en-US', { hour12: false })}
                </div>
                <button
                  onClick={openAddModal}
                  className="relative group px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 text-white font-black shadow-2xl shadow-purple-500/40 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                  <svg className="w-6 h-6 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="relative z-10">ADD STUDENT</span>
                </button>
              </div>
            </div>

            {/* Search and filters */}
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur opacity-50"></div>
                <input
                  type="text"
                  placeholder="Search students by name, number, or course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="relative w-full px-6 py-4 rounded-xl bg-white/5 border-2 border-purple-500/30 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400 transition-all font-medium"
                />
                <svg className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              
              <div className="flex items-center gap-2 px-5 py-4 rounded-xl bg-purple-500/10 border-2 border-purple-500/30">
                <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                <span className="text-purple-400 text-sm font-bold">{filteredStudents.length} RECORDS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Total Students', value: students.length, icon: '👥', gradient: 'from-cyan-500 to-blue-600', color: 'cyan' },
              { label: 'Active Courses', value: new Set(students.map(s => s.course)).size, icon: '📚', gradient: 'from-purple-500 to-pink-600', color: 'purple' },
              { label: 'Year Levels', value: new Set(students.map(s => s.year_level)).size, icon: '📊', gradient: 'from-emerald-500 to-teal-600', color: 'emerald' },
              { label: 'System Status', value: '100%', icon: '⚡', gradient: 'from-pink-500 to-rose-600', color: 'pink' }
            ].map((stat, idx) => (
              <div key={idx} className={`relative group overflow-hidden p-6 rounded-2xl bg-gradient-to-br from-slate-900/60 to-black/60 backdrop-blur-xl border-2 border-${stat.color}-500/30 hover:border-${stat.color}-400 transition-all duration-300 hover:scale-105`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 transition-opacity`}></div>
                <div className="relative flex items-center justify-between mb-4">
                  <span className="text-4xl">{stat.icon}</span>
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
                <div className={`text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r ${stat.gradient} mb-2`}>
                  {stat.value}
                </div>
                <div className="text-gray-400 text-sm font-bold uppercase">{stat.label}</div>
                <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}></div>
              </div>
            ))}
          </div>

          {/* Enhanced Students Table */}
          <div className="relative rounded-3xl bg-gradient-to-br from-slate-900/60 to-black/60 backdrop-blur-xl border-2 border-purple-500/30 overflow-hidden shadow-2xl">
            {/* Table header decoration */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
            
            {loading ? (
              <div className="flex items-center justify-center py-32">
                <div className="text-center">
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
                  </div>
                  <p className="text-gray-400 text-lg font-bold">LOADING DATABASE...</p>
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
                      <th className="px-8 py-5 text-left">
                        <span className="text-xs font-black text-purple-400 uppercase tracking-wider">Student Number</span>
                      </th>
                      <th className="px-8 py-5 text-left">
                        <span className="text-xs font-black text-pink-400 uppercase tracking-wider">Full Name</span>
                      </th>
                      <th className="px-8 py-5 text-left">
                        <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">Course</span>
                      </th>
                      <th className="px-8 py-5 text-left">
                        <span className="text-xs font-black text-purple-400 uppercase tracking-wider">Year</span>
                      </th>
                      <th className="px-8 py-5 text-left">
                        <span className="text-xs font-black text-pink-400 uppercase tracking-wider">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/10">
                    {filteredStudents.map((s, idx) => (
                      <tr 
                        key={s.id} 
                        className="group hover:bg-gradient-to-r hover:from-purple-500/5 hover:to-pink-500/5 transition-all duration-300"
                        style={{ animationDelay: `${idx * 0.05}s` }}
                      >
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border-2 border-cyan-500/30 flex items-center justify-center group-hover:scale-110 group-hover:border-cyan-400 transition-all">
                              <span className="text-cyan-400 text-sm font-black">{s.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                            <span className="text-gray-300 font-mono text-sm font-bold">{s.student_number}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div>
                            <div className="text-white font-bold text-lg">{s.first_name} {s.last_name}</div>
                            <div className="text-gray-500 text-xs font-mono mt-1">PROFILE_ID_{s.id.toString().padStart(4, '0')}</div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="inline-flex px-4 py-2 rounded-lg bg-cyan-500/10 border-2 border-cyan-500/30 group-hover:border-cyan-400 transition-all">
                            <span className="text-cyan-400 text-xs font-bold">{s.course}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <span className="text-white text-sm font-black">{s.year_level}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex gap-3">
                            <button
                              onClick={() => openEditModal(s)}
                              className="relative group/btn px-5 py-3 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border-2 border-blue-400/30 hover:border-blue-400 text-blue-300 text-xs font-black transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20 overflow-hidden"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-700"></div>
                              <span className="relative flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                EDIT
                              </span>
                            </button>
                            <button
                              onClick={() => deleteStudent(s.id)}
                              className="relative group/btn px-5 py-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 border-2 border-red-400/30 hover:border-red-400 text-red-300 text-xs font-black transition-all hover:scale-105 hover:shadow-lg hover:shadow-red-500/20 overflow-hidden"
                            >
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover/btn:translate-x-[200%] transition-transform duration-700"></div>
                              <span className="relative flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                DELETE
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-8 py-20 text-center">
                          <div className="text-gray-500 text-lg font-bold">NO STUDENTS FOUND</div>
                          <div className="text-gray-600 text-sm mt-2">Try adjusting your search query</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Table footer */}
            <div className="px-8 py-5 border-t-2 border-purple-500/20 bg-gradient-to-r from-black/60 to-purple-900/20">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-gray-500">SHOWING {filteredStudents.length} OF {students.length} TOTAL RECORDS</span>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <span className="text-emerald-400 font-bold">DATABASE SYNCED</span>
                  </div>
                  <span className="text-gray-600">|</span>
                  <span className="text-gray-500">LATENCY: 8ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
          onClick={() => { setShowModal(false); setEditId(null); }} 
        >
          <div
            className="w-full max-w-3xl bg-gradient-to-br from-slate-900/98 via-purple-900/98 to-slate-900/98 border-2 border-purple-500/40 rounded-3xl p-10 shadow-2xl shadow-purple-500/20 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Animated corner decorations */}
            <div className="absolute top-0 left-0 w-24 h-24 border-t-2 border-l-2 border-cyan-400/50 rounded-tl-3xl"></div>
            <div className="absolute top-0 right-0 w-24 h-24 border-t-2 border-r-2 border-purple-400/50 rounded-tr-3xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 border-b-2 border-l-2 border-purple-400/50 rounded-bl-3xl"></div>
            <div className="absolute bottom-0 right-0 w-24 h-24 border-b-2 border-r-2 border-cyan-400/50 rounded-br-3xl"></div>

            {/* Top decoration bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>

            {/* Scan line effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-400/5 via-transparent to-purple-400/5 animate-pulse pointer-events-none"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-xl blur-lg opacity-75"></div>
                    <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                      {editId ? "EDIT STUDENT" : "NEW STUDENT"}
                    </h2>
                    <p className="text-gray-400 text-sm">Neural profile configuration</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-3 rounded-xl hover:bg-red-500/20 border-2 border-red-500/30 hover:border-red-400 text-red-400 transition-all hover:scale-110"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Student Number */}
                <div>
                  <label className="block text-sm font-black text-cyan-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1 h-4 bg-cyan-400"></div>
                    Student Number
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                    <input
                      type="text"
                      className="relative w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-cyan-500/30 focus:border-cyan-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-mono font-bold"
                      placeholder="XXXX-XXX"
                      value={studentNumber}
                      onChange={(e) => setStudentNumber(e.target.value)}
                    />
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                  </div>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-black text-purple-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                      <div className="w-1 h-4 bg-purple-400"></div>
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-purple-500/30 focus:border-purple-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold"
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-black text-pink-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                      <div className="w-1 h-4 bg-pink-400"></div>
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-pink-500/30 focus:border-pink-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all font-bold"
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                {/* Course */}
                <div>
                  <label className="block text-sm font-black text-cyan-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1 h-4 bg-cyan-400"></div>
                    Course
                  </label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-cyan-500/30 focus:border-cyan-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-bold"
                    placeholder="e.g., BS Information Technology"
                  />
                </div>

                {/* Year Level */}
                <div>
                  <label className="block text-sm font-black text-purple-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-1 h-4 bg-purple-400"></div>
                    Year Level
                  </label>
                  <input
                    type="number"
                    value={yearLevel}
                    onChange={(e) => setYearLevel(e.target.value)}
                    className="w-full px-6 py-4 rounded-xl bg-black/40 border-2 border-purple-500/30 focus:border-purple-400 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-bold"
                    placeholder="1-4"
                    min="1"
                    max="4"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-10 flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditId(null);
                  }}
                  className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 border-2 border-gray-500/30 hover:border-gray-400 text-gray-300 font-black transition-all hover:scale-105"
                >
                  CANCEL
                </button>
                <button
                  onClick={saveStudent}
                  disabled={saving || (!editId && !studentNumber.trim() && !firstName.trim() && !lastName.trim())}
                  className="relative group/save px-10 py-4 rounded-xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600 text-white font-black shadow-2xl shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover/save:translate-x-[200%] transition-transform duration-1000"></div>
                  {saving ? (
                    <span className="relative flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      PROCESSING...
                    </span>
                  ) : (
                    <span className="relative flex items-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                      SAVE STUDENT
                    </span>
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
