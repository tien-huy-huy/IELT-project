import { useState, useEffect } from "react";
import { ArrowLeft, Check, Eye, RotateCcw, X } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import attemptService from "@/services/attemptService";

type QuestionReviewItem = {
  id: number;
  content: string;
  answer: string;
  correct: string;
  status: "correct" | "wrong" | "skipped";
};
const QUESTION_LABEL = "Câu";

export default function ResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { attemptId } = useParams();

  const examState = location.state as {
    answers?: Record<number, string>;
    textAnswer?: string;
    elapsedSeconds?: number;
    examSkill?: string;
    examTitle?: string;
  } | null;

  const [isLoading, setIsLoading] = useState(true);
  const [resultData, setResultData] = useState<any>(null);
  const [questions, setQuestions] = useState<QuestionReviewItem[]>([]);

  // Lấy dữ liệu kết quả & chi tiết đề thi từ API
  useEffect(() => {
    if (!attemptId || attemptId === "undefined") {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    // 1. Lấy kết quả tổng quan (GET /attempts/:id/result)
    attemptService
      .getResult(attemptId)
      .then((res: any) => {
        if (!isMounted) return;
        const data = res?.data || res;
        setResultData(data);

        // Danh sách câu hỏi (đã gồm cả câu bỏ trống) lấy trực tiếp từ kết quả
        if (Array.isArray(data?.questions)) {
          setQuestions(
            data.questions.map((q: any): QuestionReviewItem => ({
              id: q.qNo,
              content: q.questionSummary || `${QUESTION_LABEL} ${q.qNo}`,
              answer: q.userAnswer || "",
              correct: q.correctAnswer || "",
              status: !q.isAnswered ? "skipped" : q.isCorrect ? "correct" : "wrong",
            })),
          );
        }

        // Nếu là Listening, Speaking, Writing thì chuyển đúng trang chuyên biệt
        const skill = (data?.test?.skill || "").toUpperCase();
        if (skill === "LISTENING") {
          navigate(`/exam/listening/result/${attemptId}`, { replace: true });
        } else if (skill === "SPEAKING") {
          navigate(`/exam/speaking/result/${attemptId}`, { replace: true });
        } else if (skill === "WRITING") {
          navigate(`/exam/writing/result/${attemptId}`, { replace: true });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [attemptId, navigate]);

  if (!attemptId || attemptId === "undefined") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-200 rounded-lg p-8 max-w-md w-full text-center flex flex-col items-center">
          <p className="text-gray-800 font-semibold mb-2">Không tìm thấy thông tin kết quả thi</p>
          <p className="text-sm text-gray-500 mb-6">Mã lượt thi không hợp lệ hoặc chưa hoàn tất nộp bài.</p>
          <Link to="/tests" className="px-5 py-2.5 bg-[#062962] text-white rounded font-medium text-sm hover:bg-[#083a88]">
            Quay lại kho đề thi
          </Link>
        </div>
      </div>
    );
  }

  // Thông tin bài thi
  const examTitle = resultData?.test?.title || "";
  const timeText = resultData?.timeSpentFormatted || "--:--";
  const bandScore = resultData?.bandScore != null ? String(resultData.bandScore) : "--";
  const correctCount = questions.filter((q) => q.status === "correct").length;
  const wrongCount = questions.filter((q) => q.status === "wrong").length;
  const unansweredCount = questions.filter((q) => q.status === "skipped").length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-5 lg:py-8">
        {/* Header */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">Kết quả bài thi Reading</p>
            <h1 className="mt-1 text-xl font-bold text-gray-800 sm:text-2xl">{examTitle}</h1>
          </div>
          <Link
            to="/tests"
            className="flex w-fit items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            <ArrowLeft size={16} /> Quay lại thư viện
          </Link>
        </div>

        {/* Thống kê kết quả */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-[#062962] p-5 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-white">Band Score</p>
            <p className="mt-3 text-3xl font-bold text-white">Band {bandScore}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500">Câu đúng</p>
            <p className="mt-3 text-3xl font-bold text-green-600">{correctCount}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500">Câu sai</p>
            <p className="mt-3 text-3xl font-bold text-red-600">{wrongCount}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500">Chưa trả lời</p>
            <p className="mt-3 text-3xl font-bold text-gray-600">{unansweredCount}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500">Thời gian làm bài</p>
            <p className="mt-3 text-2xl font-bold text-[#062962]">{timeText}</p>
          </div>
        </div>

        {/* Nội dung kết quả */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-800">Chi tiết đáp án các câu hỏi</h2>
              <div className="flex gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Check size={14} className="text-green-600" /> Đúng
                </span>
                <span className="flex items-center gap-1">
                  <X size={14} className="text-red-500" /> Sai · <X size={14} className="text-gray-400" /> Bỏ qua
                </span>
              </div>
            </div>

            {isLoading && <p className="text-sm text-gray-500 py-4">Đang tải chi tiết đáp án...</p>}

            {!isLoading && questions.length === 0 && (
              <p className="text-sm text-gray-500 py-4">Bài thi đã được ghi nhận và nộp thành công.</p>
            )}

            <div className="divide-y divide-gray-200">
              {questions.map((question) => {
                const isCorrect = question.status === "correct";
                const isSkipped = question.status === "skipped";
                return (
                  <div key={question.id} className="py-4 first:pt-0">
                    <div className="flex items-start gap-3">
                      <span className={`shrink-0 pt-0.5 ${isCorrect ? "text-green-600" : isSkipped ? "text-gray-400" : "text-red-500"}`}>
                        {isCorrect ? <Check size={18} /> : <X size={18} />}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-800">
                          Câu {question.id}. {question.content}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                          <span>
                            <span className="text-gray-500">Bạn chọn:</span>{" "}
                            <strong className={isSkipped ? "text-gray-400 italic" : "text-gray-800"}>
                              {isSkipped ? "(Chưa trả lời)" : question.answer}
                            </strong>
                          </span>
                          {!isCorrect && question.correct && (
                            <span>
                              <span className="text-gray-500">Đáp án đúng:</span>{" "}
                              <strong className="text-green-600">{question.correct}</strong>
                            </span>
                          )}
                          <span className={`font-semibold ${isCorrect ? "text-green-600" : isSkipped ? "text-gray-500" : "text-red-500"}`}>
                            {isCorrect ? "Lựa chọn đúng" : isSkipped ? "Bỏ qua" : "Lựa chọn sai"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Cột bên phải: Danh sách câu & Hành động */}
          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4">
            <h3 className="mb-3 font-bold text-gray-800">Danh sách câu hỏi</h3>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {questions.map((item) => {
                const id = item.id;

                return (
                  <div
                    key={id}
                    className={`aspect-square flex items-center justify-center rounded-lg border text-xs font-medium ${
                      item.status === "correct"
                        ? "border-green-200 bg-green-100 text-green-700"
                        : item.status === "wrong"
                        ? "border-red-200 bg-red-100 text-red-600"
                        : "border-gray-200 text-gray-500"
                    }`}
                  >
                    {id}
                  </div>
                );
              })}
            </div>

            <Link
              to={`/review/${attemptId}`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#062962] px-4 py-3 text-sm font-medium text-white hover:bg-[#041f49]"
            >
              <Eye size={16} /> Xem giải thích chi tiết
            </Link>
            <Link
              to={
                resultData?.test?.id
                  ? `/exam/${(resultData?.test?.skill || "reading").toLowerCase()}?testId=${resultData.test.id}`
                  : "/tests"
              }
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium hover:bg-gray-100"
            >
              <RotateCcw size={16} /> Làm lại bài thi
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
