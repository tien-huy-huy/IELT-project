import { ArrowLeft, Check, RotateCcw, X } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

type ReviewState = {
  answers?: Record<number, string>;
  textAnswer?: string;
  elapsedSeconds?: number;
  examSkill?: string;
  examTitle?: string;
};

export default function ReviewPage() {
  const location = useLocation();
  const { attemptId } = useParams();
  const reviewState = location.state as ReviewState | null;
  const submittedAnswers = reviewState?.answers ?? {};
  const examTitle =
    reviewState?.examTitle ?? "IELTS Collection 1 Reading Test 1";

  const questionContent = [
    "The first green roof in the study was installed in 1998.",
    "Installing a green roof costs less than installing a conventional roof.",
    "All buildings in the city can support a green roof.",
    "Green roofs can reduce the noise entering a building.",
    "Green roofs never need additional water.",
    "The city introduced financial support for green roofs in 2009.",
  ];

  const questions = [
    {
      id: 1,
      correct: "TRUE",
      evidenceLabel: "Đoạn A",
      evidence:
        "“A research project in the city of Bellford began in 1998, when the first experimental green roof was installed...”",
    },
    {
      id: 2,
      correct: "FALSE",
      evidenceLabel: "Đoạn D",
      evidence:
        "“Installation was initially more expensive than a conventional roof.” Bài đọc nói chi phí ban đầu cao hơn, không phải thấp hơn.",
    },
    {
      id: 3,
      correct: "NOT GIVEN",
      evidenceLabel: "Đoạn C",
      evidence:
        "Bài đọc chỉ nói một số green roof được thiết kế cho động vật hoang dã và không thể an toàn cho người sử dụng, nhưng không nói mọi tòa nhà đều có thể hỗ trợ.",
    },
    {
      id: 4,
      correct: "TRUE",
      evidenceLabel: "Đoạn C",
      evidence:
        "“The soil and vegetation helped reduce noise entering the building.”",
    },
    {
      id: 5,
      correct: "FALSE",
      evidenceLabel: "Đoạn D",
      evidence:
        "“Additional watering was still required during exceptionally dry periods.” Green roof vẫn cần tưới thêm.",
    },
    {
      id: 6,
      correct: "TRUE",
      evidenceLabel: "Đoạn E",
      evidence:
        "“In 2009, Bellford introduced grants to help owners meet the initial cost.”",
    },
  ].map((question) => {
    const answer = submittedAnswers[question.id];
    return {
      ...question,
      content: questionContent[question.id - 1],
      answer: answer ?? "Chưa trả lời",
      status: answer === question.correct ? "correct" : "wrong",
    };
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-5 lg:py-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">Xem lại bài thi</p>
            <h1 className="mt-1 text-xl font-bold text-gray-800 sm:text-2xl">
              {examTitle}
            </h1>
          </div>
          <Link
            to={`/result/${attemptId ?? "1"}`}
            state={reviewState}
            className="flex w-fit items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-100"
          >
            <ArrowLeft size={16} />
            Quay lại kết quả
          </Link>
        </div>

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
                      {question.status === "correct" ? <Check size={15} /> : <X size={15} />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        Câu {question.id}. {question.content}
                      </p>
                      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                        <div className="rounded-lg bg-gray-50 px-3 py-2">
                          <span className="text-gray-500">Bạn chọn:</span>{" "}
                          <strong>{question.answer}</strong>
                        </div>
                        <div className="rounded-lg bg-green-50 px-3 py-2">
                          <span className="text-gray-500">Đáp án đúng:</span>{" "}
                          <strong className="text-green-700">{question.correct}</strong>
                        </div>
                      </div>
                      <div className="mt-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm">
                        <p className="font-medium text-[#062962]">Bằng chứng — {question.evidenceLabel}</p>
                        <p className="mt-1 leading-6 text-gray-700">{question.evidence}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="py-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">
                    7
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-800">
                      Câu 7. The grants helped building owners pay the ______ of a green roof.
                    </p>
                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <div className="rounded-lg bg-gray-50 px-3 py-2">
                        <span className="text-gray-500">Bạn chọn:</span>{" "}
                        <strong>{reviewState?.textAnswer?.trim() || "Chưa trả lời"}</strong>
                      </div>
                      <div className="rounded-lg bg-green-50 px-3 py-2">
                        <span className="text-gray-500">Đáp án đúng:</span>{" "}
                        <strong className="text-green-700">initial cost</strong>
                      </div>
                    </div>
                    <div className="mt-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm">
                      <p className="font-medium text-[#062962]">Bằng chứng — Đoạn E</p>
                      <p className="mt-1 leading-6 text-gray-700">
                        “In 2009, Bellford introduced grants to help owners meet the initial cost.”
                      </p>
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
              to={`/exam/${attemptId ?? "1"}`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium hover:bg-gray-100"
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
