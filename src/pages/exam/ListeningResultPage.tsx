import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, X, RotateCcw } from 'lucide-react';
import attemptService from '@/services/attemptService';

interface ResultQuestionItem {
  qNo: number;
  partNo: number;
  questionType: string;
  questionSummary: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  isAnswered: boolean;
}

export default function ListeningResultPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState<ResultQuestionItem[]>([]);
  const [bandScore, setBandScore] = useState('--');
  const [accuracyVal, setAccuracyVal] = useState(0);
  const [timeSpentText, setTimeSpentText] = useState('--:--');
  const [testTitle, setTestTitle] = useState('Listening Test');
  const [category, setCategory] = useState('');
  const [testId, setTestId] = useState('1');
  const [selectedPartFilter, setSelectedPartFilter] = useState<number | 'ALL'>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Lấy kết quả từ API (GET /attempts/:id/result theo api.md)
  useEffect(() => {
    if (!attemptId || attemptId === 'undefined') {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    attemptService
      .getResult(attemptId)
      .then((res: any) => {
        const data = res?.data || res;
        if (data) {
          if (data.bandScore !== undefined) setBandScore(String(data.bandScore));
          if (data.accuracy !== undefined) setAccuracyVal(Math.round(data.accuracy));
          if (data.timeSpentFormatted) setTimeSpentText(data.timeSpentFormatted);
          if (data.test?.title) setTestTitle(data.test.title);
          if (data.test?.id) setTestId(String(data.test.id));
          if (data.test?.category) setCategory(data.test.category);
          if (Array.isArray(data.listeningQuestions)) {
            setResults(data.listeningQuestions);
          }
        }
      })
      .catch((err) => {
        console.error('Fetch listening result error:', err);
      })
      .finally(() => setIsLoading(false));
  }, [attemptId]);

  if (!attemptId || attemptId === 'undefined') {
    return (
      <div className="w-full bg-[#f8fafc] py-20 min-h-screen flex items-center justify-center">
        <div className="bg-white border border-[#dce1e7] rounded-lg p-8 max-w-md w-full text-center flex flex-col items-center">
          <p className="text-gray-800 font-semibold mb-2">Không tìm thấy thông tin kết quả thi</p>
          <p className="text-sm text-gray-500 mb-6">Mã lượt thi không hợp lệ hoặc chưa hoàn tất nộp bài.</p>
          <Link to="/tests" className="px-5 py-2.5 bg-[#062962] text-white rounded font-medium text-sm hover:bg-[#083a88]">
            Quay lại kho đề thi
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full bg-[#f8fafc] py-20 min-h-screen flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#062962] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-600 font-medium text-sm">Đang tải kết quả bài thi Listening...</p>
      </div>
    );
  }

  const totalQuestions = results.length;
  const correctCount = results.filter((q) => q.isCorrect).length;
  const incorrectCount = totalQuestions - correctCount;
  const skippedCount = results.filter((q) => !q.isAnswered).length;
  const partNumbers = Array.from(new Set(results.map((q) => q.partNo))).sort((a, b) => a - b);
  const categoryLabel = category === 'GENERAL_TRAINING' ? 'IELTS General Training' : category === 'ACADEMIC' ? 'IELTS Academic' : 'IELTS';

  // Lọc câu theo part
  const displayQuestions =
    selectedPartFilter === 'ALL'
      ? results
      : results.filter((q) => q.partNo === selectedPartFilter);

  return (
    <div className="w-full bg-[#f8fafc] py-10 min-h-screen">
      <div className="w-full max-w-[1240px] mx-auto px-6 flex flex-col gap-8">
        {/* Nút quay lại */}
        <Link
          to="/tests"
          className="inline-flex items-center gap-2 text-xs text-[#697586] hover:text-[#062962] font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về danh sách đề thi</span>
        </Link>

        {/* Header Kết quả chuẩn Figma Q01 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold text-[#062962]">
              Kết quả bài thi Listening
            </h1>
            <p className="text-sm text-[#697586]">
              {categoryLabel} · {testTitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/exam/listening?testId=${testId}`)}
            className="h-10 px-4 bg-[#062962] hover:bg-[#0b3b84] text-white rounded-[6px] text-sm font-semibold transition cursor-pointer flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Làm lại bài thi</span>
          </button>
        </div>

        {/* Card Thống kê điểm số tổng kết */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-[#dfe5ee] rounded-[10px] p-5 shadow-xs flex flex-col gap-1">
            <span className="text-xs text-[#697586] font-medium">Band Score</span>
            <span className="text-3xl font-extrabold text-[#062962]">{bandScore}</span>
            <span className="text-[11px] text-emerald-600 font-semibold">IELTS Listening Band</span>
          </div>

          <div className="bg-white border border-[#dfe5ee] rounded-[10px] p-5 shadow-xs flex flex-col gap-1">
            <span className="text-xs text-[#697586] font-medium">Độ chính xác</span>
            <span className="text-3xl font-extrabold text-[#202d40]">{accuracyVal}%</span>
            <span className="text-[11px] text-[#697586]">
              {correctCount}/{totalQuestions} câu đúng
            </span>
          </div>

          <div className="bg-white border border-[#dfe5ee] rounded-[10px] p-5 shadow-xs flex flex-col gap-1">
            <span className="text-xs text-[#697586] font-medium">Thời gian hoàn thành</span>
            <span className="text-3xl font-extrabold text-[#202d40]">{timeSpentText}</span>
            <span className="text-[11px] text-[#697586]">Thời gian làm bài</span>
          </div>

          <div className="bg-white border border-[#dfe5ee] rounded-[10px] p-5 shadow-xs flex flex-col gap-1">
            <span className="text-xs text-[#697586] font-medium">Số câu sai</span>
            <span className="text-3xl font-extrabold text-[#c23f45]">{incorrectCount}</span>
            <span className="text-[11px] text-[#697586]">câu chưa chính xác</span>
          </div>
        </div>

        {/* Card Chi tiết đáp án */}
        <div className="bg-white border border-[#dfe5ee] rounded-[10px] overflow-hidden shadow-xs flex flex-col">
          {/* Bộ lọc Part */}
          <div className="p-6 border-b border-[#dfe5ee] flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#202d40]">
              Chi tiết câu trả lời & Giải thích
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedPartFilter('ALL')}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold cursor-pointer ${selectedPartFilter === 'ALL'
                    ? 'bg-[#062962] text-white'
                    : 'bg-[#f1f5fb] text-[#202d40] hover:bg-gray-200'
                  }`}
              >
                Tất cả ({results.length})
              </button>
              {[1, 2, 3, 4].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPartFilter(p)}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold cursor-pointer ${selectedPartFilter === p
                      ? 'bg-[#062962] text-white'
                      : 'bg-[#f1f5fb] text-[#202d40] hover:bg-gray-200'
                    }`}
                >
                  Part {p}
                </button>
              ))}
            </div>
          </div>

          {/* Bảng danh sách câu */}
          <div className="divide-y divide-[#dfe5ee]">
            {displayQuestions.map((q) => (
              <div
                key={q.qNo}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f8fafc] transition"
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`text-sm font-bold shrink-0 pt-0.5 ${q.isCorrect ? 'text-emerald-700' : 'text-red-600'
                      }`}
                  >
                    {q.qNo}.
                  </span>

                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-[#697586] uppercase tracking-wide">
                      Part {q.partNo} · {q.questionType}
                    </span>
                    <span className="text-sm font-medium text-[#202d40]">
                      {q.questionSummary}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6 sm:justify-end shrink-0 pl-11 sm:pl-0">
                  <div className="flex flex-col text-xs text-right">
                    <span className="text-[#697586]">Bạn chọn:</span>
                    <span
                      className={`font-semibold ${q.isCorrect ? 'text-emerald-700' : !q.isAnswered ? 'text-gray-400 italic' : 'text-red-600 line-through'
                        }`}
                    >
                      {q.userAnswer ? q.userAnswer : '(Bỏ qua)'}
                    </span>
                  </div>

                  {(!q.isCorrect) && (
                    <div className="flex flex-col text-xs text-right">
                      <span className="text-[#697586]">Đáp án đúng:</span>
                      <span className="font-semibold text-emerald-700">
                        {q.correctAnswer}
                      </span>
                    </div>
                  )}

                  <div className="w-6 flex justify-center">
                    {q.isCorrect ? (
                      <Check className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <X className={`w-5 h-5 ${q.isAnswered ? 'text-red-500' : 'text-gray-400'}`} />
                    )}
                  </div>
                </div>
              </div>
            ))}

            {displayQuestions.length === 0 && (
              <div className="py-16 text-center text-sm text-[#697586]">
                Chưa có dữ liệu bài làm hoặc đang tải kết quả từ máy chủ...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
