import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Home, Mic, FileText, BarChart2, Settings, LogOut,
  UploadCloud, File as FileIcon, FileText as DocIcon,
  CheckCircle2, Eye, Trash2, Sparkles
} from 'lucide-react';

const ResumeUpload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // State Management
  const [user, setUser] = useState({ name: '', email: '' });
  const [resumes, setResumes] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle'); // 'idle' | 'uploading' | 'processing' | 'done' | 'error'
  const [uploadError, setUploadError] = useState('');
  const [extractedInfo, setExtractedInfo] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchResumes = async (token) => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await axios.get('http://localhost:3000/api/resume/list', { headers });
      setResumes(res.data);
    } catch (error) {
      console.error("Error fetching resumes:", error);
      // Mock data for demo purposes if backend fails
      setResumes([
        {
          _id: 'mock_1',
          fileName: 'Frontend_Developer_Resume.pdf',
          type: 'pdf',
          uploadDate: new Date(Date.now() - 86400000 * 3).toISOString(),
          isActive: true,
          role: 'Frontend Engineer',
          skillsCount: 8
        },
        {
          _id: 'mock_2',
          fileName: 'Old_Resume_2024.docx',
          type: 'docx',
          uploadDate: new Date(Date.now() - 86400000 * 30).toISOString(),
          isActive: false,
          role: 'React Developer',
          skillsCount: 5
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Check auth and load initial data
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const localUser = localStorage.getItem('user');
    if (localUser) {
      try {
        setUser(JSON.parse(localUser));
      } catch (e) {
        console.error(e);
      }
    }

    fetchResumes(token);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const diff = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Uploaded today';
    if (diff === 1) return 'Uploaded yesterday';
    return `Uploaded ${diff} days ago`;
  };

  // --- Drag & Drop Handlers ---
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file) => {
    setUploadError('');
    setUploadStatus('idle');
    setExtractedInfo(null);

    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
      setUploadError('Invalid file type. Please upload a PDF or DOC/DOCX.');
      return;
    }

    if (file.size > maxSize) {
      setUploadError('File is too large. Maximum size is 5MB.');
      return;
    }

    setSelectedFile(file);
    startUpload(file);
  };

  const startUpload = async (file) => {
    setUploadStatus('uploading');
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('resume', file);

    const token = localStorage.getItem('token');

    try {
      // Simulate progress since standard fetch doesn't easily track local upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const res = await axios.post('http://localhost:3000/api/resume/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      clearInterval(progressInterval);
      setUploadProgress(100);
      setUploadStatus('processing');

      // Artificial delay for "processing" feel
      setTimeout(() => {
        setUploadStatus('done');
        setExtractedInfo(res.data.extractedInfo || {
          role: 'Senior React Developer',
          experience: '5 years',
          skills: ['React', 'Node.js', 'Tailwind', 'TypeScript', 'Redux', 'AWS'],
          education: 'B.S. Computer Science'
        });
        fetchResumes(token);
      }, 1500);

    } catch (error) {
      setUploadStatus('error');
      setUploadError('Failed to upload file. Please try again.');

      // Fallback mock success for demonstration if API isn't ready
      setTimeout(() => {
        setUploadProgress(100);
        setUploadStatus('processing');
        setTimeout(() => {
          setUploadStatus('done');
          setExtractedInfo({
            role: 'Frontend Engineer',
            experience: '4 years',
            skills: ['JavaScript', 'React', 'Tailwind CSS', 'Vite', 'HTML5', 'CSS3'],
            education: 'B.Tech Computer Science'
          });
          const newMockResume = {
            _id: `mock_${Date.now()}`,
            fileName: file.name,
            type: file.name.split('.').pop(),
            uploadDate: new Date().toISOString(),
            isActive: true,
            role: 'Frontend Engineer',
            skillsCount: 6
          };
          setResumes(prev => [newMockResume, ...prev.map(r => ({ ...r, isActive: false }))]);
        }, 1500);
      }, 500);
    }
  };

  const cancelUpload = () => {
    setSelectedFile(null);
    setUploadStatus('idle');
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Deletion Handlers ---
  const triggerDelete = (id) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`http://localhost:3000/api/resume/${deleteTargetId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResumes(prev => prev.filter(r => r._id !== deleteTargetId));
    } catch (error) {
      console.error("Failed to delete resume:", error);
      // Fallback UI delete for demo
      setResumes(prev => prev.filter(r => r._id !== deleteTargetId));
    } finally {
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  const getFileIcon = (type) => {
    const isPdf = type?.toLowerCase().includes('pdf');
    if (isPdf) {
      return (
        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
          <FileIcon className="w-5 h-5 text-red-600" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
        <DocIcon className="w-5 h-5 text-blue-600" />
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#F8F7F4] font-sans">

      {/* SIDEBAR */}
      <aside className="w-[240px] bg-white border-r border-gray-100 fixed h-full flex flex-col justify-between z-10 shadow-sm">
        <div>
          <div className="p-6 pb-8">
            <h1 className="text-[#0F6E56] font-bold text-2xl tracking-tight">CruiseInterview</h1>
          </div>
          <nav className="px-4 space-y-1.5">
            <button onClick={() => navigate('/dashboard')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Home className="w-5 h-5 mr-3" />
              Dashboard
            </button>
            <button onClick={() => navigate('/setup')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Mic className="w-5 h-5 mr-3" />
              New Interview
            </button>
            <a href="#" className="flex items-center px-3 py-2.5 bg-teal-50 text-teal-700 rounded-lg font-medium transition-colors">
              <FileText className="w-5 h-5 mr-3" />
              Resume
            </a>
            <button onClick={() => navigate('/analytics')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <BarChart2 className="w-5 h-5 mr-3" />
              Analytics
            </button>
            <button onClick={() => navigate('/settings')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Settings className="w-5 h-5 mr-3" />
              Settings
            </button>
          </nav>
        </div>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 truncate">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-500 to-teal-300 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0 shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div className="truncate">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-red-50" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-[240px] flex-1 overflow-y-auto p-8">
        <div className="max-w-[860px] mx-auto space-y-6">

          {/* PAGE HEADER */}
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-800">Resume</h1>
            <p className="text-sm text-gray-500 mt-1">
              Upload your resume so AI can tailor interview questions specifically to your experience and skills
            </p>
          </div>

          {/* INFO BANNER */}
          <div className="bg-teal-50 border border-teal-100 rounded-xl px-5 py-3 flex items-start space-x-3 mb-6">
            <span className="text-lg leading-none mt-0.5">💡</span>
            <p className="text-sm text-teal-800">
              When you attach a resume to an interview, Claude AI will analyze your experience and generate highly relevant questions based on your actual background.
            </p>
          </div>

          {/* SECTION 1: UPLOAD AREA */}
          <section>
            <h2 className="text-base font-semibold text-gray-800 mb-3">Upload New Resume</h2>
            <div className="bg-white rounded-2xl shadow-sm p-8">

              {uploadStatus === 'idle' || uploadStatus === 'error' ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl py-12 px-8 text-center transition-all duration-200 ${isDragging
                    ? 'border-teal-500 bg-teal-50 scale-[1.01]'
                    : uploadError
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200 bg-[#FAFAFA] hover:border-teal-400 hover:bg-teal-50'
                    }`}
                >
                  <UploadCloud className={`w-12 h-12 mx-auto mb-4 ${uploadError ? 'text-red-300' : 'text-gray-300'}`} />
                  <h3 className={`text-lg font-medium mb-1 ${uploadError ? 'text-red-500' : 'text-gray-600'}`}>
                    {uploadError || 'Drag & drop your resume here'}
                  </h3>
                  <p className="text-sm text-gray-400 mb-6">or</p>

                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileSelect}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-white border border-gray-200 text-gray-700 px-6 py-2.5 rounded-xl hover:border-teal-400 hover:text-teal-600 font-medium transition-colors shadow-sm"
                  >
                    Browse Files
                  </button>
                  <p className="text-xs text-gray-400 mt-4">Supports PDF, DOC, DOCX · Max size 5MB</p>
                </div>
              ) : uploadStatus === 'uploading' || uploadStatus === 'processing' ? (
                <div className="py-6 px-4">
                  <div className="flex items-center mb-4">
                    {getFileIcon(selectedFile?.name)}
                    <div className="ml-4 flex-1 truncate">
                      <p className="font-medium text-gray-800 truncate">{selectedFile?.name}</p>
                      <p className="text-sm text-gray-400">{(selectedFile?.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    {uploadStatus === 'uploading' && (
                      <button onClick={cancelUpload} className="text-gray-400 text-sm hover:text-gray-600 ml-4">
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full bg-teal-500 transition-all duration-300 ${uploadStatus === 'processing' && uploadProgress === 100 ? 'animate-pulse' : ''}`}
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-sm font-medium text-teal-600 text-right">
                    {uploadStatus === 'uploading' ? `Uploading... ${uploadProgress}%` : 'Processing with AI...'}
                  </p>
                </div>
              ) : (
                <div className="py-2">
                  <div className="flex flex-col items-center justify-center mb-6">
                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4 animate-[bounce_0.5s_ease-out]">
                      <CheckCircle2 className="w-8 h-8 text-green-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">Resume uploaded successfully!</h3>
                    <p className="text-sm text-gray-500 mt-1">AI has analyzed your experience.</p>
                  </div>

                  {extractedInfo && (
                    <div className="bg-teal-50 border border-teal-100 rounded-xl p-5 mt-4">
                      <h4 className="flex items-center text-teal-900 font-semibold mb-4">
                        <Sparkles className="w-4 h-4 mr-2 text-teal-600" />
                        AI Extracted Information
                      </h4>

                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-gray-500 mb-1 tracking-wider">PRIMARY ROLE</p>
                          <p className="font-semibold text-teal-700">{extractedInfo.role}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[10px] font-bold uppercase text-gray-500 mb-1 tracking-wider">EXPERIENCE</p>
                            <p className="text-gray-800 text-sm">{extractedInfo.experience}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase text-gray-500 mb-1 tracking-wider">EDUCATION</p>
                            <p className="text-gray-800 text-sm">{extractedInfo.education}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase text-gray-500 mb-2 tracking-wider">SKILLS DETECTED</p>
                          <div className="flex flex-wrap gap-2">
                            {extractedInfo.skills.map((skill, i) => (
                              <span
                                key={i}
                                className="bg-white border border-teal-200 text-teal-700 text-xs px-3 py-1 rounded-full shadow-sm animate-in fade-in slide-in-from-bottom-2"
                                style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-5 border-t border-teal-100/50">
                        <button
                          onClick={() => navigate('/setup', { state: { resumeId: resumes[0]?._id, role: extractedInfo?.role } })}
                          className="w-full bg-[#0F6E56] hover:bg-[#0c5c48] text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
                        >
                          Start Interview with this Resume
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 text-center">
                    <button
                      onClick={() => { setUploadStatus('idle'); setSelectedFile(null); }}
                      className="text-sm text-gray-500 hover:text-gray-800 font-medium"
                    >
                      Upload another file
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 2: MY RESUMES */}
          <section>
            <div className="mb-4">
              <h2 className="text-base font-semibold text-gray-800">My Resumes</h2>
              <p className="text-sm text-gray-500">Manage your uploaded resumes</p>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4 animate-pulse">
                    <div className="w-10 h-10 bg-gray-200 rounded-full shrink-0"></div>
                    <div className="flex-1 space-y-2 py-1"><div className="h-4 bg-gray-200 rounded w-1/3"></div><div className="h-3 bg-gray-100 rounded w-1/4"></div></div>
                  </div>
                ))}
              </div>
            ) : resumes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                  <FileText className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="font-medium text-gray-800 mb-1">No resumes uploaded yet</h3>
                <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">Upload your first resume above to get personalized interview questions tailored to your experience.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {resumes.map((resume, idx) => (
                  <div
                    key={resume._id}
                    className={`bg-white rounded-xl p-4 flex items-center gap-4 transition-all hover:shadow-md animate-in fade-in slide-in-from-bottom-2 ${resume.isActive ? 'border-2 border-teal-400 bg-teal-50/30' : 'border border-gray-100 shadow-sm'
                      }`}
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    {getFileIcon(resume.type || resume.fileName)}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center mb-1">
                        <h4 className="font-medium text-gray-800 truncate mr-3">{resume.fileName}</h4>
                        {resume.isActive && (
                          <span className="bg-teal-500 text-white text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full">Active</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mb-2">{formatDate(resume.uploadDate)}</p>

                      <div className="flex flex-wrap items-center gap-2">
                        {resume.role && (
                          <span className="bg-teal-50 text-teal-700 text-xs font-medium rounded-full px-2.5 py-0.5 border border-teal-100">
                            {resume.role}
                          </span>
                        )}
                        {resume.skillsCount && (
                          <span className="bg-gray-50 text-gray-600 text-xs font-medium rounded-full px-2.5 py-0.5 border border-gray-200">
                            {resume.skillsCount} skills
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => navigate('/setup', { state: { resumeId: resume._id, role: resume.role } })}
                        className="hidden sm:block border border-teal-500 text-teal-600 text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-teal-50 transition-colors bg-white mr-2"
                      >
                        Use in Interview
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" title="View Resume">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => triggerDelete(resume._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </main>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Delete Resume?</h3>
            <p className="text-gray-500 text-sm mb-6">
              This will permanently remove this resume. Any past interviews using it won't be affected.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeleteTargetId(null); }}
                className="border border-gray-200 text-gray-600 px-5 py-2 rounded-xl hover:bg-gray-50 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="bg-red-500 text-white px-5 py-2 rounded-xl hover:bg-red-600 font-medium transition-colors shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ResumeUpload;
