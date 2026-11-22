import { ArrowLeft, Check, Eye, RotateCcw, X } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

export default function ResultPage() {
  const location = useLocation();
  const { attemptId } = useParams();
  const examState = location.state as
    | {
        answers?: Record<number, string>;
        textAnswer?: string;
        elapsedSeconds?: number;
        examSkill?: string;
        examTitle?: string;
      }
    | null;
  const submittedAnswers = examState?.answers ?? {};
  const elapsedSeconds = examState?.elapsedSeconds ?? 0;
  const examSkill = examState?.examSkill ?? "Reading";
  const examTitle = examState?.examTitle ?? "IELTS Collection 1 Reading Test 1";

  const formatElapsedTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const questionContent = [
    "The first green roof in the study was installed in 1998.",
    "Installing a green roof costs less than installing a conventional roof.",
    "All buildings in the city can support a green roof.",
    "Green roofs can reduce the noise entering a building.",
    "Green roofs never need additional water.",
    "The city introduced financial support for green roofs in 2009.",
  ];

  const questions = [
    { id: 1, correct: "TRUE" },
    { id: 2, correct: "FALSE" },
    { id: 3, correct: "NOT GIVEN" },
    { id: 4, correct: "TRUE" },
    { id: 5, correct: "FALSE" },
    { id: 6, correct: "TRUE" },
  ].map((question) => {
    const answer = submittedAnswers[question.id];
    return {
      ...question,
      answer: answer ?? "Chưa trả lời",
      content: questionContent[question.id - 1],
      status: answer === question.correct ? "correct" : "wrong",
    };
  });

  const correctCount = questions.filter((item) => item.status === "correct").length;
  const answeredCount = Object.keys(submittedAnswers).length;
  const wrongCount = answeredCount - correctCount;
  const unansweredCount = Math.max(40 - answeredCount, 0);
  const estimatedCorrectOutOf40 =
    answeredCount > 0
      ? Math.round((correctCount / Math.min(answeredCount, 40)) * 40)
      : 0;

  const getEstimatedBand = (score: number) => {
    if (score >= 39) return "9.0";
    if (score >= 37) return "8.5";
    if (score >= 35) return "8.0";
    if (score >= 33) return "7.5";
    if (score >= 30) return "7.0";
    if (score >= 27) return "6.5";
    if (score >= 23) return "6.0";
    if (score >= 19) return "5.5";
    if (score >= 15) return "5.0";
    if (score >= 12) return "4.5";
    return "4.0";
  };

  const estimatedBand = getEstimatedBand(estimatedCorrectOutOf40);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-5 lg:py-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">Kết quả bài thi</p>
            <h1 className="mt-1 text-xl font-bold text-gray-800 sm:text-2xl">
              {examTitle}
            </h1>
          </div>

          <Link
            to="/tests"
            className="flex w-fit items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            <ArrowLeft size={16} />
            Quay lại thư viện
          </Link>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-[#062962] p-5 sm:p-6 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-white sm:text-base">Điểm ước tính</p>
            <p className="mt-3 text-3xl font-bold text-white">{estimatedBand}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500 sm:text-base">Câu đúng</p>
            <p className="mt-3 text-3xl font-bold text-green-600">{correctCount}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500 sm:text-base">Câu sai</p>
            <p className="mt-3 text-3xl font-bold text-red-600">{wrongCount}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500 sm:text-base">Chưa trả lời</p>
            <p className="mt-3 text-3xl font-bold text-gray-600">{unansweredCount}</p>
          </div>
          <div className="min-h-28 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 text-center flex flex-col items-center justify-center">
            <p className="text-sm text-gray-500 sm:text-base">Thời gian làm bài</p>
            <p className="mt-3 text-2xl font-bold text-[#062962]">
              {formatElapsedTime(elapsedSeconds)}
            </p>
          </div>
        </div>

        {/* <div className="pt-2">
          <h3>Đáp án</h3>
        </div> */}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-800">Câu 1–6</h2>
              <div className="flex gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Check size={14} className="text-green-600" /> Đúng
                </span>
                <span className="flex items-center gap-1">
                  <X size={14} className="text-red-500" /> Sai
                </span>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {questions.map((question) => (
                <div key={question.id} className="py-4 first:pt-0">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        question.status === "correct"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {question.status === "correct" ? (
                        <Check size={15} />
                      ) : (
                        <X size={15} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        Câu {question.id}. {question.content}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                        <div className="rounded-lg bg-gray-50 px-3 py-2">
                          <span className="text-gray-500">Bạn chọn:</span>{" "}
                          <strong>{question.answer}</strong>
                        </div>
                        <span
                          className={`rounded-lg px-3 py-2 font-medium ${
                            question.status === "correct"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {question.status === "correct" ? "Lựa chọn đúng" : "Lựa chọn sai"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="py-4">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      examState?.textAnswer?.trim().toLowerCase() === "initial cost"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {examState?.textAnswer?.trim().toLowerCase() === "initial cost" ? (
                      <Check size={15} />
                    ) : (
                      <X size={15} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-800">
                      Câu 7. The grants helped building owners pay the ______ of a green roof.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <div className="rounded-lg bg-gray-50 px-3 py-2">
                        <span className="text-gray-500">Bạn chọn:</span>{" "}
                        <strong>{examState?.textAnswer?.trim() || "Chưa trả lời"}</strong>
                      </div>
                      <span
                        className={`rounded-lg px-3 py-2 font-medium ${
                          examState?.textAnswer?.trim().toLowerCase() === "initial cost"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {examState?.textAnswer?.trim().toLowerCase() === "initial cost"
                          ? "Lựa chọn đúng"
                          : "Lựa chọn sai"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-4">
            <h3 className="mb-3 font-bold text-gray-800">Danh sách câu hỏi</h3>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {Array.from({ length: 40 }, (_, index) => {
                const id = index + 1;
                const answer = questions.find((item) => item.id === id);

                return (
                  <button
                    key={id}
                    className={`aspect-square rounded-lg border text-xs ${
                      answer?.status === "correct"
                        ? "border-green-200 bg-green-100 text-green-700"
                        : answer?.status === "wrong"
                          ? "border-red-200 bg-red-100 text-red-600"
                          : "border-gray-200 text-gray-500 hover:border-[#062962]"
                    }`}
                  >
                    {id}
                  </button>
                );
              })}
            </div>

            <Link
              to={`/review/${attemptId ?? "1"}`}
              state={{
                answers: submittedAnswers,
                textAnswer: examState?.textAnswer,
                elapsedSeconds,
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#062962] px-4 py-3 text-sm font-medium text-white hover:bg-[#041f49]"
            >
              <Eye size={16} />
              Xem đáp án chi tiết
            </Link>
            <Link
              to={`/exam/${attemptId ?? "1"}`}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium hover:bg-gray-100"
            >
              <RotateCcw size={16} />
              Làm lại bài thi
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
