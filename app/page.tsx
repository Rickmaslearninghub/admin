"use client";

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronDown, Edit2, LogOut, Plus, Trash2, Upload, X, Play } from 'lucide-react';
import { CONTACT_EMAIL, LEVELS, type NewsItem, type VideoItem, getBannerText, getNewsItems, getVideoLibrary, getYouTubeVideoId, isSupportedVideoUrl, setBannerText, setNewsItems, setVideoLibrary } from './lib/site-data';

type VideoFormData = {
  title: string;
  description: string;
  youtubeUrl: string; // still storing as youtubeUrl for backward compatibility; contains any embed URL
  level: (typeof LEVELS)[number];
  isPublished: boolean;
};

const adminSections = ['Students', 'Instructors', 'Courses', 'Pricing', 'Videos', 'News', 'Float Banner'];

const emptyVideoForm: VideoFormData = {
  title: '',
  description: '',
  youtubeUrl: '',
  level: 'Beginner',
  isPublished: true,
};

const emptyNewsForm = {
  title: '',
  summary: '',
  pdfUrl: '',
};

export default function AdminDashboard() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [bannerText, setBannerTextState] = useState('');
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>('Videos');
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [saveError, setSaveError] = useState('');
  const [newsForm, setNewsForm] = useState(emptyNewsForm);
  const [videoForm, setVideoForm] = useState<VideoFormData>(emptyVideoForm);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setVideos(getVideoLibrary());
    setNews(getNewsItems());
    setBannerTextState(getBannerText());
  }, []);

  const saveVideos = (next: VideoItem[]) => {
    setVideos(next);
    setVideoLibrary(next);
  };

  const saveNews = (next: NewsItem[]) => {
    setNews(next);
    setNewsItems(next);
  };

  const handleVideoSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError('');

    // Accept YouTube links or known embed URLs (Bunny / mediadelivery)
    if (!isSupportedVideoUrl(videoForm.youtubeUrl)) {
      setSaveError('Enter a valid YouTube link or an embed URL (e.g. https://player.mediadelivery.net/embed/LIBRARY_ID/VIDEO_ID).');
      return;
    }

    setIsLoading(true);

    try {
      const paddedVideo: VideoItem = {
        id: editingVideo?.id || crypto.randomUUID(),
        title: videoForm.title.trim(),
        description: videoForm.description.trim(),
        youtubeUrl: videoForm.youtubeUrl.trim(),
        level: videoForm.level,
        isPublished: videoForm.isPublished,
        createdAt: editingVideo?.createdAt || new Date().toISOString(),
      };

      const nextVideos = editingVideo
        ? videos.map((video) => (video.id === editingVideo.id ? paddedVideo : video))
        : [paddedVideo, ...videos];

      saveVideos(nextVideos);
      setShowVideoModal(false);
      setVideoForm(emptyVideoForm);
      setEditingVideo(null);
    } catch (error) {
      console.error(error);
      setSaveError('Unable to save the video right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const openNewVideoModal = () => {
    setEditingVideo(null);
    setSaveError('');
    setVideoForm(emptyVideoForm);
    setShowVideoModal(true);
  };

  const handleEditVideo = (video: VideoItem) => {
    setEditingVideo(video);
    setVideoForm({
      title: video.title,
      description: video.description,
      youtubeUrl: video.youtubeUrl,
      level: video.level,
      isPublished: video.isPublished,
    });
    setShowVideoModal(true);
  };

  const handleDeleteVideo = (videoId: string) => {
    if (!confirm('Delete this video?')) return;
    saveVideos(videos.filter((video) => video.id !== videoId));
  };

  const handleNewsSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = newsForm.title.trim();
    const cleanSummary = newsForm.summary.trim();
    if (!cleanTitle || !cleanSummary) return;

    const created: NewsItem = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      summary: cleanSummary,
      pdfUrl: newsForm.pdfUrl.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveNews([created, ...news]);
    setNewsForm(emptyNewsForm);
    setShowNewsModal(false);
  };

  const handleDeleteNews = (id: string) => {
    if (!confirm('Delete this post?')) return;
    saveNews(news.filter((entry) => entry.id !== id));
  };

  const handleBannerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextText = bannerText.trim() || 'Learn with confidence. Build your future with RMCodeLab Academy.';
    setBannerTextState(nextText);
    setBannerText(nextText);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-12">
          <div>
            <h1 className="bg-gradient-to-r from-blue-600 to-amber-500 bg-clip-text text-2xl font-bold text-transparent lg:text-3xl">
              RMCodeLab Admin
            </h1>
            <p className="mt-1 text-xs text-gray-600 lg:text-sm">Admin dashboard • video and content management</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="http://localhost:3000" target="_blank" className="hidden rounded-full border-2 border-blue-600 px-4 py-2 font-semibold text-blue-600 transition hover:bg-blue-50 sm:block">
              View Website
            </Link>
            <button type="button" className="flex items-center gap-2 rounded-lg px-4 py-2 font-semibold text-red-600 transition hover:bg-red-50">
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12">
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-blue-600">Admin Dashboard</p>
          <h2 className="mt-3 text-4xl font-bold text-gray-900 lg:text-5xl">Secure Control Center</h2>
          <p className="mt-4 max-w-2xl text-gray-600">Manage videos, course announcements, floating messages, and all the user-facing learning content.</p>
        </motion.section>

        <div className="mb-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {adminSections.map((item, index) => (
            <motion.div key={item} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md">
              <p className="font-semibold text-gray-900">{item}</p>
              <p className="mt-2 text-sm text-gray-600">Administrative controls and publishing tools</p>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
          <div className="bg-gradient-to-r from-blue-600 to-amber-500 p-6 text-white">
            <div className="flex cursor-pointer items-center justify-between" onClick={() => setExpandedSection(expandedSection === 'Videos' ? null : 'Videos')}>
              <div className="flex items-center gap-3">
                <Upload size={24} />
                <div>
                  <h2 className="text-2xl font-bold">Video Management</h2>
                  <p className="mt-1 text-sm text-blue-100">Add and manage uploaded course videos by level</p>
                </div>
              </div>
              <ChevronDown size={24} className={`transition-transform ${expandedSection === 'Videos' ? 'rotate-180' : ''}`} />
            </div>
          </div>

          {expandedSection === 'Videos' && (
            <div className="p-6">
              <button type="button" onClick={openNewVideoModal} className="mb-6 flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-amber-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:shadow-xl">
                <Plus size={20} /> Add New Video
              </button>

              <div className="grid gap-4">
                {videos.length === 0 ? (
                  <div className="rounded-lg border-2 border-dashed border-gray-300 py-12 text-center">
                    <Upload size={48} className="mx-auto mb-3 text-gray-400" />
                    <p className="text-lg font-semibold text-gray-600">No videos yet</p>
                    <p className="text-gray-500">Add your first course video to start populating the learning library.</p>
                  </div>
                ) : (
                  videos.map((video) => (
                    <div key={video.id} className="rounded-lg border border-gray-200 p-4 transition hover:shadow-md">
                      <div className="flex items-start gap-4">
                        <div className="hidden sm:block flex-shrink-0">
                        {getYouTubeVideoId(video.youtubeUrl) ? (
                          <img src={`https://img.youtube.com/vi/${getYouTubeVideoId(video.youtubeUrl)}/maxresdefault.jpg`} alt={video.title} className="h-16 w-24 rounded object-cover" />
                        ) : (
                          <div className="flex h-16 w-24 items-center justify-center rounded bg-gray-100 text-sm font-semibold text-gray-600">
                            <Play size={20} />
                            <span className="ml-2">Embed</span>
                          </div>
                        )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="mb-2 flex flex-wrap gap-2">
                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">{video.level}</span>
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${video.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                              {video.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </div>
                          <h3 className="line-clamp-1 text-lg font-bold text-gray-900">{video.title}</h3>
                          <p className="mt-1 line-clamp-2 text-sm text-gray-600">{video.description || 'No description available'}</p>
                          <a href={video.youtubeUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-blue-600">Watch on YouTube →</a>
                        </div>
                        <div className="flex flex-shrink-0 gap-2">
                          <button type="button" onClick={() => handleEditVideo(video)} className="rounded p-2 text-blue-600 transition hover:bg-blue-50" title="Edit video">
                            <Edit2 size={18} />
                          </button>
                          <button type="button" onClick={() => handleDeleteVideo(video.id)} className="rounded p-2 text-red-600 transition hover:bg-red-50" title="Delete video">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-white">
            <div className="flex cursor-pointer items-center justify-between" onClick={() => setExpandedSection(expandedSection === 'News' ? null : 'News')}>
              <div>
                <h2 className="text-2xl font-bold">News & Announcements</h2>
                <p className="mt-1 text-sm text-orange-100">Post updates and PDF resources for users</p>
              </div>
              <ChevronDown size={24} className={`transition-transform ${expandedSection === 'News' ? 'rotate-180' : ''}`} />
            </div>
          </div>

          {expandedSection === 'News' && (
            <div className="p-6">
              <button type="button" onClick={() => setShowNewsModal(true)} className="mb-6 flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:shadow-xl">
                <Plus size={20} /> Add News
              </button>

              <div className="space-y-3">
                {news.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-gray-300 p-6 text-gray-500">No announcements yet.</p>
                ) : (
                  news.map((entry) => (
                    <div key={entry.id} className="flex items-start justify-between rounded-lg border border-gray-200 p-4">
                      <div>
                        <p className="font-semibold text-gray-900">{entry.title}</p>
                        <p className="mt-2 text-sm text-gray-600">{entry.summary}</p>
                        {entry.pdfUrl && (
                          <a href={entry.pdfUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-blue-600">Open PDF</a>
                        )}
                      </div>
                      <button type="button" onClick={() => handleDeleteNews(entry.id)} className="rounded p-2 text-red-600 transition hover:bg-red-50">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6 text-white">
            <div className="flex cursor-pointer items-center justify-between" onClick={() => setExpandedSection(expandedSection === 'Float Banner' ? null : 'Float Banner')}>
              <div>
                <h2 className="text-2xl font-bold">Floating Banner Message</h2>
                <p className="mt-1 text-sm text-cyan-100">Update the sentence shown at the bottom of the user screen</p>
              </div>
              <ChevronDown size={24} className={`transition-transform ${expandedSection === 'Float Banner' ? 'rotate-180' : ''}`} />
            </div>
          </div>

          {expandedSection === 'Float Banner' && (
            <div className="p-6">
              <form onSubmit={handleBannerSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">Banner sentence</label>
                  <input value={bannerText} onChange={(event) => setBannerTextState(event.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="Add a short announcement that scrolls at the bottom of the website" />
                </div>
                <button type="submit" className="rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition hover:shadow-xl">Save banner</button>
              </form>
            </div>
          )}
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-gray-600">Total Videos</p>
            <p className="mt-2 text-4xl font-bold text-blue-600">{videos.length}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-gray-600">Published</p>
            <p className="mt-2 text-4xl font-bold text-green-600">{videos.filter((video) => video.isPublished).length}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-gray-600">Drafts</p>
            <p className="mt-2 text-4xl font-bold text-amber-600">{videos.filter((video) => !video.isPublished).length}</p>
          </div>
        </div>
      </div>

      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowVideoModal(false)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">{editingVideo ? 'Edit Video' : 'Add New Video'}</h2>
              <button type="button" onClick={() => setShowVideoModal(false)} className="rounded p-1 transition hover:bg-gray-100"><X size={24} /></button>
            </div>

            <form onSubmit={handleVideoSubmit} className="space-y-4">
              {saveError && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</p>}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Video Title *</label>
                <input value={videoForm.title} onChange={(event) => setVideoForm({ ...videoForm, title: event.target.value })} required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="Enter video title" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Video Embed URL *</label>
                <input type="url" value={videoForm.youtubeUrl} onChange={(event) => setVideoForm({ ...videoForm, youtubeUrl: event.target.value })} required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="YouTube or Bunny Stream embed URL (e.g. https://player.mediadelivery.net/embed/LIBRARY_ID/VIDEO_ID)" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Description</label>
                <textarea value={videoForm.description} onChange={(event) => setVideoForm({ ...videoForm, description: event.target.value })} rows={3} className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="Add a short description for the lesson" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Level</label>
                <select value={videoForm.level} onChange={(event) => setVideoForm({ ...videoForm, level: event.target.value as (typeof LEVELS)[number] })} className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200">
                  {LEVELS.map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input id="publish-video" type="checkbox" checked={videoForm.isPublished} onChange={(event) => setVideoForm({ ...videoForm, isPublished: event.target.checked })} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <label htmlFor="publish-video" className="text-sm font-semibold text-gray-700">Publish video</label>
              </div>

              <div className="flex gap-3 border-t border-gray-200 pt-4">
                <button type="button" onClick={() => setShowVideoModal(false)} className="flex-1 rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={isLoading} className="flex-1 rounded-lg bg-gradient-to-r from-blue-600 to-amber-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:shadow-xl disabled:opacity-60">
                  {isLoading ? 'Saving...' : editingVideo ? 'Update Video' : 'Add Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNewsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowNewsModal(false)}>
          <div className="w-full max-w-xl rounded-2xl bg-white p-6" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Add Announcement</h2>
              <button type="button" onClick={() => setShowNewsModal(false)} className="rounded p-1 transition hover:bg-gray-100"><X size={24} /></button>
            </div>

            <form onSubmit={handleNewsSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Title</label>
                <input value={newsForm.title} onChange={(event) => setNewsForm({ ...newsForm, title: event.target.value })} required className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="New course update" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">Announcement text</label>
                <textarea value={newsForm.summary} onChange={(event) => setNewsForm({ ...newsForm, summary: event.target.value })} required rows={4} className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="Write your announcement or important update." />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">PDF URL (optional)</label>
                <input value={newsForm.pdfUrl} onChange={(event) => setNewsForm({ ...newsForm, pdfUrl: event.target.value })} className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" placeholder="https://example.com/files/announcement.pdf" />
              </div>
              <div className="flex gap-3 border-t border-gray-200 pt-4">
                <button type="button" onClick={() => setShowNewsModal(false)} className="flex-1 rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 font-semibold text-white shadow-lg transition hover:shadow-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-600">
        <p>Contact: <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-blue-600">{CONTACT_EMAIL}</a></p>
      </footer>
    </main>
  );
}
