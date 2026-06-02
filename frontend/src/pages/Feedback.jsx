import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  CheckCircle2, 
  AlertCircle, 
  BarChart3, 
  ArrowLeft,
  ThumbsUp,
  BrainCircuit,
  MessageSquare,
  BookOpen
} from 'lucide-react';

const Feedback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { sessionId } = useParams();

  const interviewData = location.state?.interviewData || [];
  const report = location.state?.report;

  if (!interviewData.length && !report) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8F7F4]">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-800">No Feedback Data Found</h2>
          <p className="text-gray-500">It seems you haven't completed the interview or there was an error.</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-[#0F6E56] text-white rounded-lg hover:bg-[#085041] transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] p-6 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Interview Feedback Report</h1>
        </div>

        {/* Overall Report Section */}
        {report && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Overall Performance</h2>
                <p className="text-gray-500 text-sm">Summary of your interview session</p>
              </div>
              <div className="ml-auto">
                <div className="flex flex-col items-center justify-center bg-gray-50 px-6 py-3 rounded-xl border border-gray-100">
                  <span className="text-3xl font-bold text-[#0F6E56]">{report.overallScore}</span>
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">Score</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-green-50 p-5 rounded-xl border border-green-100">
                <div className="flex items-center mb-3">
                  <ThumbsUp className="w-5 h-5 text-green-600 mr-2" />
                  <h3 className="font-semibold text-green-900">Key Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {report.strengths?.map((item, idx) => (
                    <li key={idx} className="text-sm text-green-800 flex items-start">
                      <span className="mr-2 mt-1">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 p-5 rounded-xl border border-orange-100">
                <div className="flex items-center mb-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 mr-2" />
                  <h3 className="font-semibold text-orange-900">Areas for Improvement</h3>
                </div>
                <ul className="space-y-2">
                  {report.weaknesses?.map((item, idx) => (
                    <li key={idx} className="text-sm text-orange-800 flex items-start">
                      <span className="mr-2 mt-1">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                <div className="flex items-center mb-3">
                  <BookOpen className="w-5 h-5 text-blue-600 mr-2" />
                  <h3 className="font-semibold text-blue-900">Suggested Study Topics</h3>
                </div>
                <ul className="space-y-2">
                  {report.suggestedStudyTopics?.map((item, idx) => (
                    <li key={idx} className="text-sm text-blue-800 flex items-start">
                      <span className="mr-2 mt-1">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Q&A Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <MessageSquare className="w-6 h-6 mr-3 text-[#0F6E56]" />
            Question-by-Question Breakdown
          </h2>

          {interviewData.map((item, index) => (
            <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
              
              <div className="flex space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-100 text-gray-600 font-bold rounded-full flex items-center justify-center">
                  Q{index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-gray-900 leading-snug">
                    {item.question}
                  </h3>
                </div>
              </div>

              <div className="pl-12 space-y-4">
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Your Answer</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{item.candidateAnswer}</p>
                </div>

                {item.evaluation ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100">
                      <p className="text-xs font-bold text-teal-700 uppercase tracking-wider mb-2">Feedback</p>
                      <p className="text-sm text-teal-900">{item.evaluation.feedback}</p>
                      <div className="mt-3 pt-3 border-t border-teal-100">
                        <p className="text-xs font-bold text-teal-700 uppercase tracking-wider mb-1">Technical Correctness</p>
                        <p className="text-sm text-teal-900">{item.evaluation.technicalCorrectness}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {item.evaluation.coveredConcepts?.length > 0 && (
                        <div className="bg-green-50/50 p-4 rounded-xl border border-green-100">
                          <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-2 flex items-center">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            Covered Concepts
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {item.evaluation.coveredConcepts.map((concept, i) => (
                              <span key={i} className="px-2.5 py-1 bg-green-100 text-green-800 rounded-lg text-xs font-medium">
                                {concept}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {item.evaluation.missedConcepts?.length > 0 && (
                        <div className="bg-red-50/50 p-4 rounded-xl border border-red-100">
                          <p className="text-xs font-bold text-red-700 uppercase tracking-wider mb-2 flex items-center">
                            <AlertCircle className="w-3.5 h-3.5 mr-1" />
                            Missed Concepts
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {item.evaluation.missedConcepts.map((concept, i) => (
                              <span key={i} className="px-2.5 py-1 bg-red-100 text-red-800 rounded-lg text-xs font-medium">
                                {concept}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                    <p className="text-sm text-yellow-800">Evaluation not available for this question.</p>
                  </div>
                )}
              </div>
            </div>
          ))}

        </div>
        
        <div className="pt-6 flex justify-center">
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-8 py-3 bg-[#0F6E56] text-white font-medium rounded-xl hover:bg-[#085041] transition-colors shadow-sm"
          >
            Return to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
};

export default Feedback;
