import React, { useState } from 'react';
import { Upload, Music, Video, Play, Download, Loader2, AlertCircle } from 'lucide-react';
import { uploadFiles, getJobStatus } from './api';

function App() {
    const [audioFile, setAudioFile] = useState(null);
    const [videoFiles, setVideoFiles] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [progress, setProgress] = useState(0);
    const [eta, setEta] = useState(null);

    const [durationMode, setDurationMode] = useState('match_video');

    const handleAudioChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setAudioFile(e.target.files[0]);
        }
    };

    const handleVideoChange = (e) => {
        if (e.target.files) {
            setVideoFiles(Array.from(e.target.files));
        }
    };

    const handleFuse = async () => {
        if (!audioFile || videoFiles.length === 0) {
            setError("Please select both an audio file and at least one video file.");
            return;
        }

        setIsProcessing(true);
        setError(null);
        setResult(null);
        setProgress(0);
        setEta(null);

        try {
            const data = await uploadFiles(audioFile, videoFiles, durationMode);
            const jobId = data.job_id;

            const interval = setInterval(async () => {
                try {
                    const statusData = await getJobStatus(jobId);
                    setProgress(statusData.progress);
                    setEta(statusData.eta);

                    if (statusData.status === 'completed') {
                        clearInterval(interval);
                        setResult(statusData);
                        setIsProcessing(false);
                    } else if (statusData.status === 'failed') {
                        clearInterval(interval);
                        setError(statusData.message || "Processing failed");
                        setIsProcessing(false);
                    }
                } catch (err) {
                    console.error("Polling error", err);
                }
            }, 1000);

        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || "An error occurred during upload.");
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
            {/* Header */}
            <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
                        <Play className="w-6 h-6 text-white fill-white" />
                    </div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        SonicFusion
                    </h1>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-12 space-y-12">

                {/* Hero */}
                <div className="text-center space-y-4">
                    <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                        Fuse Your <span className="text-indigo-400">Sound</span> & <span className="text-purple-400">Vision</span>
                    </h2>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                        Upload an MP3 track and multiple MP4 clips. We'll stitch the videos together and overlay your audio perfectly.
                    </p>
                </div>

                {/* Upload Section */}
                <div className="grid md:grid-cols-2 gap-8">

                    {/* Audio Upload */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-slate-400 uppercase tracking-wider">Audio Source (MP3)</label>
                        <div className={`
              relative group border-2 border-dashed rounded-2xl p-8 transition-all duration-300
              ${audioFile ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50'}
            `}>
                            <input
                                type="file"
                                accept="audio/mp3,audio/*"
                                onChange={handleAudioChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex flex-col items-center justify-center gap-3 text-center">
                                <div className={`p-3 rounded-full ${audioFile ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:scale-110 transition-transform'}`}>
                                    <Music className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-medium text-lg">
                                        {audioFile ? audioFile.name : "Drop MP3 here"}
                                    </p>
                                    {!audioFile && <p className="text-sm text-slate-500">or click to browse</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Video Upload */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-slate-400 uppercase tracking-wider">Video Clips (MP4)</label>
                        <div className={`
              relative group border-2 border-dashed rounded-2xl p-8 transition-all duration-300
              ${videoFiles.length > 0 ? 'border-purple-500 bg-purple-500/10' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50'}
            `}>
                            <input
                                type="file"
                                accept="video/mp4,video/*"
                                multiple
                                onChange={handleVideoChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="flex flex-col items-center justify-center gap-3 text-center">
                                <div className={`p-3 rounded-full ${videoFiles.length > 0 ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:scale-110 transition-transform'}`}>
                                    <Video className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-medium text-lg">
                                        {videoFiles.length > 0 ? `${videoFiles.length} videos selected` : "Drop MP4s here"}
                                    </p>
                                    {!videoFiles.length && <p className="text-sm text-slate-500">or click to browse</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Duration Control */}
                <div className="flex flex-col items-center space-y-4">
                    <label className="block text-sm font-medium text-slate-400 uppercase tracking-wider">Duration Mode</label>
                    <div className="flex bg-slate-800 p-1 rounded-xl">
                        <button
                            onClick={() => setDurationMode('match_video')}
                            className={`px-6 py-2 rounded-lg font-medium transition-all ${durationMode === 'match_video' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Match Video Length
                        </button>
                        <button
                            onClick={() => setDurationMode('match_audio')}
                            className={`px-6 py-2 rounded-lg font-medium transition-all ${durationMode === 'match_audio' ? 'bg-purple-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Match Audio Length
                        </button>
                    </div>
                    <p className="text-sm text-slate-500">
                        {durationMode === 'match_video'
                            ? "Audio will be looped or cut to fit the video."
                            : "Video will be looped or cut to fit the audio."}
                    </p>
                </div>

                {/* Action Area */}
                <div className="flex flex-col items-center justify-center space-y-6">
                    {error && (
                        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 px-4 py-2 rounded-lg border border-red-400/20">
                            <AlertCircle className="w-5 h-5" />
                            <span>{error}</span>
                        </div>
                    )}

                    {isProcessing ? (
                        <div className="w-full max-w-md space-y-2 animate-in fade-in zoom-in duration-300">
                            <div className="flex justify-between text-sm text-slate-400 font-medium">
                                <span className="flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                                    Processing...
                                </span>
                                <span>{Math.round(progress)}%</span>
                            </div>
                            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
                                <div
                                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${Math.max(5, progress)}%` }}
                                ></div>
                            </div>
                            {eta !== null && (
                                <p className="text-center text-xs text-slate-500 font-mono">
                                    Estimated time remaining: {Math.round(eta)}s
                                </p>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={handleFuse}
                            disabled={!audioFile || videoFiles.length === 0}
                            className={`
                  relative overflow-hidden group px-8 py-4 rounded-full font-bold text-lg shadow-xl transition-all
                  ${!audioFile || videoFiles.length === 0
                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-indigo-500/25 hover:scale-105 active:scale-95'}
                `}
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                <Upload className="w-5 h-5" />
                                Fuse Media
                            </span>
                        </button>
                    )}
                </div>

                {/* Result Section */}
                {result && (
                    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                        <div className="bg-slate-800/50 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
                            <div className="p-8 text-center space-y-6">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 text-green-400 mb-4">
                                    <Download className="w-8 h-8" />
                                </div>
                                <h3 className="text-3xl font-bold text-white">Fusion Complete!</h3>
                                <p className="text-slate-400">Your video is ready for download.</p>

                                <div className="flex flex-col gap-4 justify-center pt-4">
                                    <a
                                        href={`http://localhost:8000${result.download_url}`}
                                        download
                                        className="flex items-center justify-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                                    >
                                        <Download className="w-5 h-5" />
                                        Download Video
                                    </a>
                                    <button
                                        onClick={() => {
                                            setAudioFile(null);
                                            setVideoFiles([]);
                                            setResult(null);
                                            setProgress(0);
                                            setEta(null);
                                            setError(null);
                                        }}
                                        className="text-slate-400 hover:text-white font-medium transition-colors"
                                    >
                                        Start New Fusion
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    )
}

export default App

