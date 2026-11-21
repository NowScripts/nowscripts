import { useEffect, useMemo, useState } from "react";
import { httpRequest } from "../../interceptor/axiosInterceptor";
import { url } from "../../baseUrl";
import { button, primary } from "../ai-interview/interviewApi";
import { allTrackData, generateSlug, loadLessonMarkdown } from "../../utils/markdownParser";

type Module = { _id: string; title: string; courseId: string; difficulty?: string };
type Course = { _id: string; slug?: string; title: string; level: TrackLevel };
type Lesson = { _id: string; moduleId: Module | string; categorySlug?: string; title?: string; slug?: string; contentMarkdown: string; status: "draft" | "published"; updatedAt: string };
type Track = (typeof allTrackData)[number];
type TrackLevel = "Beginner" | "Intermediate" | "Advanced";
const base = `${url.replace(/\/$/, "")}/admin/content`;
const errorMessage = (error: any) => error?.response?.data?.message || "Content request failed. Please retry.";
const staticModulesForTrack = (track: Track): Module[] => track.sections.map(section => ({
  _id: `static:${track.trackId}:${generateSlug(section.sectionTitle)}`,
  title: section.sectionTitle,
  courseId: track.trackId,
  difficulty: section.lessons[0]?.difficulty,
}));

export default function AdminContent() {
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<Track>(allTrackData[0]);
  const [tracks, setTracks] = useState<Track[]>(allTrackData);
  const [creatingTrack, setCreatingTrack] = useState(false);
  const [newTrackTitle, setNewTrackTitle] = useState("");
  const [newTrackSlug, setNewTrackSlug] = useState("");
  const [newTrackLevel, setNewTrackLevel] = useState<TrackLevel>("Beginner");
  const [creatingModule, setCreatingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedLesson, setSelectedLesson] = useState("");
  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [slug, setSlug] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [assetUrl, setAssetUrl] = useState("");
  const [assetId, setAssetId] = useState("");
  const [quizJson, setQuizJson] = useState('[\n  {\n    "questionText": "What is the primary purpose of this module?",\n    "options": ["Option A", "Option B", "Option C", "Option D"],\n    "correctOptionIndex": 0,\n    "explanation": ""\n  }\n]');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadLessons = async (moduleId: string) => {
    if (!moduleId) return;
    const query = moduleId.startsWith("static:")
      ? `categorySlug=${encodeURIComponent(selectedSection?.lessons[0]?.categorySlug || "")}`
      : `moduleId=${encodeURIComponent(moduleId)}`;
    if (moduleId.startsWith("static:") && !selectedSection?.lessons.length) {
      setLessons([]);
      return;
    }
    const { data } = await httpRequest.get<{ lessons: Lesson[] }>(`${base}/lessons?${query}`);
    setLessons(data.lessons);
  };
  const isBuiltInTrack = (track: Track) => allTrackData.some(item => item.trackId === track.trackId);
  const isBuiltInModule = (module?: Module) => !module || module._id.startsWith("static:");
  const editTrack = async () => {
    if (isBuiltInTrack(selectedTrack)) return;
    const title = window.prompt("Course track name", selectedTrack.title)?.trim();
    if (!title || title === selectedTrack.title) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { data } = await httpRequest.patch<{ course: { _id: string; title: string; slug: string } }>(`${base}/courses/${selectedTrack.trackId}`, { title });
      const updated = { ...selectedTrack, title: data.course.title, slug: data.course.slug };
      setTracks(current => current.map(track => track.trackId === selectedTrack.trackId ? updated : track));
      setSelectedTrack(updated);
      setNotice("Course track updated.");
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  };
  const editModule = async () => {
    const module = modules.find(item => item._id === selectedModule);
    if (!module || isBuiltInModule(module)) return;
    const title = window.prompt("Module name", module.title)?.trim();
    if (!title || title === module.title) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const { data } = await httpRequest.patch<{ module: Module }>(`${base}/modules/${module._id}`, { title });
      setModules(current => current.map(item => item._id === module._id ? data.module : item));
      setNotice("Module updated.");
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  };
  const deleteModule = async () => {
    const module = modules.find(item => item._id === selectedModule);
    if (!module || isBuiltInModule(module) || !window.confirm(`Delete "${module.title}" and all its lessons?`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await httpRequest.delete(`${base}/modules/${module._id}`);
      const remaining = modules.filter(item => item._id !== module._id);
      setModules(remaining);
      setSelectedModule(remaining[0]?._id || "");
      setNotice("Module deleted.");
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  };
  useEffect(() => {
    const loadCustomTracks = async () => {
      try {
        const { data } = await httpRequest.get<{ courses: Course[] }>(`${base}/catalog`);
        const customTracks = data.courses
          .filter(course => !allTrackData.some(track => track.trackId === course._id || (course.slug && track.slug === course.slug)))
          .map(course => ({ trackId: course._id, slug: course.slug || generateSlug(course.title), title: course.title, sections: [] } as Track));
        setTracks(current => [...current.filter(track => allTrackData.some(item => item.trackId === track.trackId)), ...customTracks]);
      } catch (requestError) {
        setError(errorMessage(requestError));
      }
    };
    void loadCustomTracks();
  }, []);
  useEffect(() => {
    const loadTrackModules = async () => {
      if (isBuiltInTrack(selectedTrack)) {
        const trackModules = staticModulesForTrack(selectedTrack);
        setModules(trackModules);
        setSelectedModule(trackModules[0]?._id || "");
      } else {
        const { data } = await httpRequest.get<{ modules: Module[] }>(`${base}/catalog`);
        const trackModules = data.modules.filter(module => String(module.courseId) === selectedTrack.trackId);
        setModules(trackModules);
        setSelectedModule(trackModules[0]?._id || "");
      }
      setSelectedLesson("");
      setLessons([]);
    };
    void loadTrackModules().catch(error => setError(errorMessage(error)));
    setLoading(true);
    setLoading(false);
  }, [selectedTrack]);
  useEffect(() => {
    loadLessons(selectedModule).catch(error => setError(errorMessage(error)));
  }, [selectedModule]);

  const selectedModuleInfo = modules.find(module => module._id === selectedModule);
  const selectedSection = selectedTrack.sections.find(section => selectedModuleInfo?.title === section.sectionTitle);
  const staticLessons: Lesson[] = (selectedSection?.lessons || []).map(lesson => ({
    _id: `static-lesson:${selectedTrack.trackId}:${lesson.slug}`,
    moduleId: selectedModule,
    categorySlug: lesson.categorySlug,
    title: lesson.title,
    slug: lesson.slug,
    contentMarkdown: lesson.rawMarkdown,
    status: "published",
    updatedAt: lesson.lastUpdated || "",
  }));
  const visibleLessons = staticLessons.map(staticLesson => lessons.find(lesson => lesson.slug === staticLesson.slug) || staticLesson)
    .concat(lessons.filter(lesson => !staticLessons.some(item => item.slug === lesson.slug)));
  const selected = visibleLessons.find(lesson => lesson._id === selectedLesson);
  const selectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson._id);
    setTitle(lesson.title || "");
    setCategorySlug(lesson.categorySlug || "");
    setSlug(lesson.slug || "");
    if (lesson.contentMarkdown) {
      setMarkdown(lesson.contentMarkdown);
    } else if (lesson.categorySlug && lesson.slug) {
      loadLessonMarkdown(lesson.categorySlug, lesson.slug).then(md => setMarkdown(md));
    } else {
      setMarkdown("");
    }
    setStatus(lesson.status);
    setNotice("");
  };
  const createModule = async () => {
    if (!newModuleTitle.trim()) {
      setError("Enter a module name.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      const { data } = await httpRequest.post<{ module: Module }>(`${base}/modules`, {
        trackSlug: selectedTrack.slug,
        title: newModuleTitle.trim(),
        level: "Beginner",
      });
      setModules(current => [...current.filter(module => module._id !== data.module._id), data.module]);
      setSelectedModule(data.module._id);
      setNewModuleTitle("");
      setCreatingModule(false);
      setNotice("Module created. Add its first lesson in the editor.");
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally { setBusy(false); }
  };
  const createTrack = async () => {
    if (!newTrackTitle.trim() || !newTrackSlug.trim()) {
      setError("Enter a course track name and URL slug.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      const { data } = await httpRequest.post<{ course: { _id: string; slug: string; title: string; level: TrackLevel } }>(`${base}/courses`, {
        title: newTrackTitle.trim(),
        slug: newTrackSlug.trim(),
        level: newTrackLevel,
      });
      const newTrack = {
        trackId: data.course._id,
        slug: data.course.slug,
        title: data.course.title,
        sections: [],
      } as Track;
      setTracks(current => [...current, newTrack]);
      setSelectedTrack(newTrack);
      setNewTrackTitle("");
      setNewTrackSlug("");
      setCreatingTrack(false);
      setNotice("Course track created. You can now add modules to it.");
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally { setBusy(false); }
  };
  const newLesson = () => {
    setSelectedLesson("");
    setTitle("");
    setCategorySlug("");
    setSlug("");
    setMarkdown("");
    setStatus("draft");
    setNotice("");
  };
  const saveLesson = async () => {
    if (!selectedModule || !categorySlug.trim() || !title.trim() || !slug.trim() || !markdown.trim()) {
      setError("Choose a module and provide a category slug, title, lesson slug, and Markdown content.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      let moduleId = selectedModule;
      const selectedModuleInfo = modules.find(module => module._id === selectedModule);
      if (selectedModule.startsWith("static:")) {
        const { data } = await httpRequest.post<{ module: Module }>(`${base}/modules/ensure`, {
          key: selectedModule.slice("static:".length),
          title: selectedModuleInfo?.title || selectedModule,
          level: selectedModuleInfo?.difficulty,
        });
        moduleId = data.module._id;
        setSelectedModule(moduleId);
      }
      const body = { categorySlug: categorySlug.trim(), title: title.trim(), slug: slug.trim(), contentMarkdown: markdown };
      if (selectedLesson && !selectedLesson.startsWith("static-lesson:")) {
        await httpRequest.patch(`${base}/lessons/${selectedLesson}`, body);
      } else {
        const { data } = await httpRequest.post<{ lesson: Lesson }>(`${base}/lessons`, { ...body, moduleId });
        setSelectedLesson(data.lesson._id);
      }
      await loadLessons(moduleId);
      setNotice("Draft saved successfully.");
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally { setBusy(false); }
  };
  const publishLesson = async () => {
    if (!selectedLesson) return saveLesson();
    setBusy(true); setError(""); setNotice("");
    try {
      await httpRequest.post(`${base}/lessons/${selectedLesson}/publish`);
      await loadLessons(selectedModule);
      setStatus("published");
      setNotice("Lesson published successfully.");
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  };
  const uploadAsset = async (file: File) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await httpRequest.post<{ url: string }>(`${base}/assets?filename=${encodeURIComponent(file.name)}`, file, { headers: { "Content-Type": file.type }, timeout: 60000 });
      const fullUrl = `${url.replace(/\/$/, "")}${response.data.url}`;
      setAssetUrl(fullUrl);
      setAssetId(response.data.url.split("/").pop() || "");
      setMarkdown(value => `${value}\n\n![${file.name}](${fullUrl})\n`);
      setNotice("Asset uploaded. Its Markdown image link was added to the editor.");
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  };
  const removeAsset = async () => {
    if (!assetId || !window.confirm("Remove this uploaded asset? The generated Markdown link will also be removed.")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await httpRequest.delete(`${base}/assets/${assetId}`);
      setMarkdown(value => value.replace(new RegExp(`\\n*!\\[[^\\]]*\\]\\(${assetUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\)\\n?`, "g"), "\n"));
      setAssetId("");
      setAssetUrl("");
      setNotice("Uploaded asset removed.");
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally { setBusy(false); }
  };
  const saveQuiz = async (publish: boolean) => {
    if (!selectedModule) { setError("Choose a module before saving a quiz."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const questions = JSON.parse(quizJson);
      if (!Array.isArray(questions) || !questions.length) throw new Error("Quiz must contain at least one question.");
      await httpRequest.post(`${base}/quizzes`, { moduleId: selectedModule, title: `${modules.find(module => module._id === selectedModule)?.title || "Module"} quiz`, questions, status: publish ? "published" : "draft" });
      setNotice(publish ? "Quiz published successfully." : "Quiz draft saved successfully.");
    } catch (requestError: any) {
      setError(requestError instanceof SyntaxError ? "Quiz JSON is invalid." : errorMessage(requestError));
    } finally { setBusy(false); }
  };

  if (loading) return <div className="p-6" role="status">Loading content studio...</div>;
  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-3 sm:space-y-6 sm:p-6">
      <header><h1 className="text-2xl font-bold text-slate-900">Content Studio</h1><p className="mt-2 text-sm text-slate-600">Create, edit, publish, and add media to learning content without changing source files.</p></header>
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>}
      <div className="grid gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          <div><label className="text-sm font-medium text-slate-700" htmlFor="content-track">Course track</label><select id="content-track" className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm" value={selectedTrack.trackId} onChange={event => { const track = tracks.find(item => item.trackId === event.target.value); if (track) setSelectedTrack(track); }}>{tracks.map(track => <option key={track.trackId} value={track.trackId}>{track.title}</option>)}</select><div className="mt-2 flex gap-1"><button type="button" className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40" disabled={busy || isBuiltInTrack(selectedTrack)} onClick={() => void editTrack()}>Edit</button></div></div>
          <button className={`${button} w-full`} onClick={() => setCreatingTrack(value => !value)}>Create new course track</button>
          {creatingTrack && <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"><label className="block text-xs font-medium text-slate-700">Track name<input className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" value={newTrackTitle} onChange={event => setNewTrackTitle(event.target.value)} placeholder="ServiceNow Administration" /></label><label className="block text-xs font-medium text-slate-700">URL slug<input className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" value={newTrackSlug} onChange={event => setNewTrackSlug(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""))} placeholder="servicenow-administration" /></label><label className="block text-xs font-medium text-slate-700">Level<select className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" value={newTrackLevel} onChange={event => setNewTrackLevel(event.target.value as TrackLevel)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><div className="flex gap-2"><button className={`${primary} flex-1`} disabled={busy} onClick={() => void createTrack()}>Create</button><button className={`${button} flex-1`} onClick={() => setCreatingTrack(false)}>Cancel</button></div></div>}
          <div><label className="text-sm font-medium text-slate-700" htmlFor="content-module">Module</label><select id="content-module" className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm" value={selectedModule} onChange={event => { setSelectedModule(event.target.value); newLesson(); }}><option value="">Select a module</option>{modules.map(module => <option key={module._id} value={module._id}>{module.title}</option>)}</select><div className="mt-2 flex gap-1"><button type="button" className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40" disabled={busy || !selectedModule || isBuiltInModule(modules.find(item => item._id === selectedModule)!)} onClick={() => void editModule()}>Edit</button><button type="button" className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700 disabled:cursor-not-allowed disabled:opacity-40" disabled={busy || !selectedModule || isBuiltInModule(modules.find(item => item._id === selectedModule)!)} onClick={() => void deleteModule()}>Delete</button></div></div>
          <div className="flex items-center justify-between"><h2 className="text-sm font-semibold text-slate-800">Lessons</h2><button className="text-sm font-medium text-now-primary hover:underline" onClick={newLesson}>New</button></div>
          <div className="space-y-2">{visibleLessons.map(lesson => <button key={lesson._id} className={`w-full rounded-lg border p-3 text-left text-sm ${selectedLesson === lesson._id ? "border-now-primary bg-rose-50" : "border-slate-200 bg-white"}`} onClick={() => selectLesson(lesson)}><span className="block font-medium">{lesson.title || lesson.slug || "Untitled lesson"}</span><span className="mt-1 block text-xs capitalize text-slate-500">{lesson._id.startsWith("static-lesson:") ? "Current Learn content" : lesson.status}</span></button>)}{!visibleLessons.length && <p className="text-sm text-slate-500">No lessons in this module.</p>}</div>
          <button className={`${button} w-full`} onClick={() => setCreatingModule(value => !value)}>Create new module</button>
          {creatingModule && <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"><label className="block text-xs font-medium text-slate-700">New module name<input className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" value={newModuleTitle} onChange={event => setNewModuleTitle(event.target.value)} placeholder="ServiceNow Administration" /></label><div className="flex gap-2"><button className={`${primary} flex-1`} disabled={busy} onClick={() => void createModule()}>Create</button><button className={`${button} flex-1`} onClick={() => setCreatingModule(false)}>Cancel</button></div></div>}
        </aside>
        <section className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Lesson editor</h2><span className="text-xs uppercase tracking-wide text-slate-500">{selected?.status || status}</span></div>
          <div className="grid gap-4 sm:grid-cols-3"><label className="text-sm font-medium text-slate-700">Category URL slug<input className="mt-1 w-full rounded-lg border border-slate-300 p-2 font-normal" value={categorySlug} onChange={event => setCategorySlug(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""))} placeholder="csa-intro-setup" /></label><label className="text-sm font-medium text-slate-700">Title<input className="mt-1 w-full rounded-lg border border-slate-300 p-2 font-normal" value={title} onChange={event => setTitle(event.target.value)} placeholder="ServiceNow introduction" /></label><label className="text-sm font-medium text-slate-700">Lesson URL slug<input className="mt-1 w-full rounded-lg border border-slate-300 p-2 font-normal" value={slug} onChange={event => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""))} placeholder="servicenow-introduction" /></label></div>
          <label className="block text-sm font-medium text-slate-700">Markdown content<textarea className="mt-1 min-h-[26rem] w-full resize-y rounded-lg border border-slate-300 p-3 font-mono text-sm leading-6" value={markdown} onChange={event => setMarkdown(event.target.value)} placeholder="# Lesson title&#10;&#10;Write lesson content in Markdown..." /></label>
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between"><label className={`${button} cursor-pointer`}><span>Upload image / document</span><input className="sr-only" type="file" accept="image/*,.pdf,.txt" disabled={busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void uploadAsset(file); }} /></label>{assetUrl && <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm"><a className="min-w-0 break-all text-now-primary underline" href={assetUrl} target="_blank" rel="noreferrer">Open uploaded asset</a><button type="button" className="font-medium text-red-700 underline disabled:opacity-50" disabled={busy} onClick={() => void removeAsset()}>Remove uploaded asset</button></div>}<div className="flex flex-col gap-2 sm:ml-auto sm:flex-row"><button className={`${button} w-full sm:w-auto`} disabled={busy} onClick={() => void saveLesson()}>{busy ? "Saving..." : "Save draft"}</button><button className={`${primary} w-full sm:w-auto`} disabled={busy} onClick={() => void publishLesson()}>Publish lesson</button></div></div>
        </section>
      </div>
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div><h2 className="text-lg font-semibold">Quiz editor</h2><p className="mt-1 text-sm text-slate-600">Add quiz questions as JSON. Each question needs questionText, options, correctOptionIndex, and optional explanation.</p></div>
        <textarea className="min-h-64 w-full rounded-lg border border-slate-300 p-3 font-mono text-sm leading-6" value={quizJson} onChange={event => setQuizJson(event.target.value)} aria-label="Quiz questions JSON" />
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end"><button className={`${button} w-full sm:w-auto`} disabled={busy} onClick={() => void saveQuiz(false)}>Save quiz draft</button><button className={`${primary} w-full sm:w-auto`} disabled={busy} onClick={() => void saveQuiz(true)}>Publish quiz</button></div>
      </section>
    </div>
  );
}
