
import { useEffect, useState } from "react";
import { Highlighter, NotebookPen } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function ExamPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { attemptId } = useParams();
  const selectedExam = (location.state as {
    selectedExam?: {
      name?: string;
      skill?: string;
      collection?: string;
    };
  } | null)?.selectedExam;
  const examSkill = selectedExam?.skill ?? "Reading";
  const examTitle = `${selectedExam?.collection ?? "IELTS Collection 1"} ${selectedExam?.name ?? "Reading Test 1"}`;

  const parts = [
    "Part 1: Câu 1–13",
    "Part 2: Câu 14–26",
    "Part 3: Câu 27–40",
  ];

  const questions = [
    "The first green roof in the study was installed in 1998.",
    "Installing a green roof costs less than installing a conventional roof.",
    "All buildings in the city can support a green roof.",
    "Green roofs can reduce the noise entering a building.",
    "Green roofs never need additional water.",
    "The city introduced financial support for green roofs in 2009.",
  ];

  const [selectedPart, setSelectedPart] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState(1);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [textAnswer, setTextAnswer] = useState("");

  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(40 * 60);

  useEffect(() => {
    if (isSubmitted || remainingSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsSubmitted(true);
          setShowSubmitConfirm(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isSubmitted]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleExit = () => {
  // Quay lại trang trước đó
  window.history.back();
};

const handleSubmit = () => {
  setIsSubmitted(true);
  setShowSubmitConfirm(false);
  navigate(`/result/${attemptId ?? "1"}`, {
    state: {
      answers,
      textAnswer,
      elapsedSeconds: 60 * 60 - remainingSeconds,
      examSkill,
      examTitle,
    },
  });
};



  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers((prev) => {
      if (!answer.trim()) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }

      return {
        ...prev,
        [questionId]: answer,
      };
    });
  };

  const totalAnswered = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-6">

        {/* HEADER */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-800">
              {examTitle}
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              IELTS Academic · {examSkill} · 3 phần thi · 40 câu hỏi · 60 phút
            </p>
          </div>

          <button
  onClick={() => setShowExitConfirm(true)}
  className="px-4 py-2 border border-gray-300 rounded-xl
    text-sm hover:bg-gray-100 transition"
>
  ⇥ Thoát bài thi
</button>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_250px] gap-5">

          {/* LEFT CONTENT */}
          <div className="min-w-0">

            {/* PART SELECTION */}
            <div className="bg-white border border-gray-200 rounded-2xl p-2 mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {parts.map((part, index) => (
                  <button
                    key={part}
                    onClick={() => setSelectedPart(index)}
                    className={`px-3 py-3 rounded-xl text-sm transition ${
                      selectedPart === index
                        ? "bg-[#062962] text-white font-semibold"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {part}
                  </button>
                ))}
              </div>
            </div>

            {/* TOOLBAR */}
            <div className="bg-white border border-gray-200 rounded-2xl
              px-5 py-3 mb-4 flex flex-wrap justify-between items-center gap-3">

              <p className="text-sm text-gray-500">
                Dành khoảng 20 phút cho Part {selectedPart + 1}
              </p>

              <div className="flex gap-4">
                <div className="flex gap-5">
                  {/* BÚT HIGHLIGHT */}
                  <button
                    className="flex items-center gap-2 text-sm text-gray-600
                      hover:text-[#062962] transition"
                    title="Đánh dấu"
                  >
                    <Highlighter size={16} />
                    Đánh dấu
                  </button>
                  <button
                    className="flex items-center gap-2 text-sm text-gray-600
                      hover:text-[#062962] transition"
                    title="Ghi chú"
                  >
                    <NotebookPen size={16} />
                    Ghi chú
                  </button>
                </div>
              </div>
            </div>

            {/* PASSAGE + QUESTIONS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* READING PASSAGE */}
              <div className="bg-white border border-gray-200 rounded-2xl p-5">

                <p className="text-xs font-semibold text-[#062962] mb-3">
                  READING PASSAGE {selectedPart + 1}
                </p>

                <h2 className="text-lg font-bold text-gray-800 mb-4">
                  Green roofs, healthier cities
                </h2>

                <div className="text-sm text-gray-700 leading-7 space-y-4">

                  <p>
                    <b className="mr-2">A</b>
                    In many cities, roofs are an overlooked resource. A
                    research project in the city of Bellford began in 1998,
                    when the first experimental green roof was installed on
                    a public library. Instead of tiles alone, the roof
                    contained a waterproof layer, a lightweight growing
                    medium and a mixture of plants. Researchers wanted to
                    find out whether this small change could make urban
                    buildings more comfortable.
                  </p>

                  <p>
                    <b className="mr-2">B</b>
                    During summer, the team compared temperatures inside
                    the library with those in a nearby building with a
                    conventional roof. The planted roof remained cooler,
                    reducing the need for air conditioning. It also absorbed
                    some rainfall, releasing the water more slowly into the
                    drainage system. This effect was particularly useful
                    during short, heavy storms, when city drains were under
                    pressure.
                  </p>

                  <p className="mr-2">
                    <b className="mr-2">C</b>
                    The benefits were not limited to temperature and water.
                    The soil and vegetation helped reduce noise entering
                    the building. Insects soon appeared among the plants,
                    followed by birds. However, the researchers were careful
                    not to describe every green roof as a public garden:
                    some were designed only for wildlife and could not
                    safely be visited by people.
                  </p>

                  <p>
                    <b className="mr-2">D</b>
                    There were practical challenges. Installation was
                    initially more expensive than a conventional roof, and
                    regular inspections were necessary. Drought-resistant
                    plants reduced maintenance, but additional watering
                    was still required during exceptionally dry periods.
                    The team stressed that selecting plants suited to local
                    conditions was more important than creating an
                    impressive appearance.
                  </p>

                  <p>
                    <b className="mr-2">E</b>
                    In 2009, Bellford introduced grants to help owners meet
                    the initial cost. Applications increased, although the
                    long-term performance of each roof depended on careful
                    planning. The project showed that green roofs were not
                    a single solution to urban problems. Rather, they could
                    form one useful part of a wider strategy for healthier
                    cities.
                  </p>

                </div>
              </div>

              {/* QUESTIONS */}
              <div className="bg-white border border-gray-200 rounded-2xl p-5 min-w-0">

                <h2 className="text-lg font-bold text-gray-800 mb-3">
                  Questions 1–6
                </h2>

                <p className="text-sm text-gray-500 leading-6 mb-4">
                  Do the following statements agree with the information
                  given in the passage? Choose TRUE, FALSE or NOT GIVEN.
                </p>

                <div className="space-y-1">
                  {questions.map((question, index) => {
                    const questionId = index + 1;

                    return (
                      <div
                        key={questionId}
                        className="py-3 border-b border-gray-200"
                      >
                        <p className="text-sm font-medium mb-3">
                          {questionId}. {question}
                        </p>

                        <div className="flex flex-wrap gap-x-4 gap-y-2">
                          {["TRUE", "FALSE", "NOT GIVEN"].map((option) => (
                            <label
                              key={option}
                              className="flex items-center gap-1.5 text-xs
                                text-gray-600 cursor-pointer"
                            >
                              <input
                                type="radio"
                                name={`question-${questionId}`}
                                checked={answers[questionId] === option}
                                disabled={isSubmitted}
                                onChange={() =>
                                  handleAnswer(questionId, option)
                                }
                                className="accent-[#062962]"
                              />
                              {option}
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* QUESTION 7 */}
                <div className="mt-5">
                  <h2 className="text-lg font-bold mb-3">
                    Question 7
                  </h2>

                  <p className="text-sm text-gray-500 mb-3">
                    Choose NO MORE THAN TWO WORDS from the passage.
                  </p>

                  <p className="text-sm mb-3">
                    <b>7.</b> The grants helped building owners pay the
                    ______ of a green roof.
                  </p>

                  <input
                    type="text"
                    value={textAnswer}
                    disabled={isSubmitted}
                    onChange={(e) => {
                      setTextAnswer(e.target.value);
                      handleAnswer(7, e.target.value);
                    }}
                    placeholder="Nhập câu trả lời"
                    className="w-full px-4 py-3 bg-gray-50 border
                      border-gray-200 rounded-xl text-sm outline-none
                      focus:border-[#062962] focus:ring-1 focus:ring-[#062962]"
                  />

                  <div className="flex justify-end mt-4">
                    <button className="px-4 py-2 border border-gray-200
                      rounded-xl text-sm hover:bg-gray-100 transition">
                      Câu 8–13 →
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM NAVIGATION */}
            <div className="bg-white border border-gray-200 rounded-2xl
              p-4 mt-4 flex justify-between items-center gap-3">

              <p className="text-sm text-gray-500">
                Part {selectedPart + 1} / 3
              </p>

              <button
                onClick={() =>
                  setSelectedPart((prev) => Math.min(prev + 1, 2))
                }
                className="px-5 py-2.5 bg-[#062962] text-white
                  rounded-xl text-sm hover:bg-blue-900 transition"
              >
                Phần tiếp theo →
              </button>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="flex flex-col gap-4">

            {/* TIMER */}
            <div className="bg-white border border-gray-200
              rounded-2xl p-5">

              <p className="text-sm text-gray-500">
                ◷ Thời gian còn lại
              </p>

              <h2 className="text-3xl font-bold text-[#062962]
                text-center py-4 tabular-nums">
                {formatTime(remainingSeconds)}
              </h2>

              <button
  onClick={() => setShowSubmitConfirm(true)}
  disabled={isSubmitted}
  className="w-full bg-[#062962] text-white py-3
    rounded-xl text-sm font-semibold hover:bg-blue-900
    transition disabled:opacity-50"
>
  {isSubmitted ? "Đã nộp bài" : "Nộp bài"}
</button>
            </div>

            {/* QUESTION NAVIGATION */}
            <div className="bg-white border border-gray-200
              rounded-2xl p-4">

              <h3 className="font-bold text-base mb-3">
                Danh sách câu hỏi
              </h3>

              <p className="text-xs text-gray-500 mb-4">
                Đã trả lời {totalAnswered} / 40 câu
              </p>

              {[1, 2, 3].map((part) => (
                <div key={part} className="mb-5">

                  <p className="text-sm font-semibold mb-2">
                    Part {part}
                  </p>

                  <div className="grid grid-cols-5 gap-2">
                    {Array.from(
                      { length: part === 3 ? 14 : 13 },
                      (_, i) => {
                        const questionId =
                          part === 1 ? i + 1 :
                          part === 2 ? i + 14 :
                          i + 27;

                        return (
                          <button
                            key={questionId}
                            onClick={() =>
                              setSelectedQuestion(questionId)
                            }
                            className={`aspect-square rounded-lg border
                              text-xs transition ${
                                selectedQuestion === questionId
                                  ? "border-[#062962] bg-blue-100 text-[#062962] font-bold"
                                  : answers[questionId]
                                  ? "bg-[#062962] text-white border-[#062962]"
                                  : "border-gray-200 hover:border-[#062962]"
                              }`}
                          >
                            {questionId}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}

              <div className="border-t border-gray-200 pt-3 space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="w-3 h-3 bg-[#062962] rounded-sm"></span>
                  Đã trả lời
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="w-3 h-3 bg-blue-100 border border-[#062962] rounded-sm"></span>
                  Đang chọn
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="w-3 h-3 border border-gray-300 rounded-sm"></span>
                  Chưa trả lời
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* POPUP XÁC NHẬN THOÁT */}
{showExitConfirm && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center
      bg-black/50 p-4"
    onClick={() => setShowExitConfirm(false)}
  >
    <div
      className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-12 h-12 rounded-full bg-red-100
        flex items-center justify-center mx-auto mb-4">
        <span className="text-red-600 text-2xl">!</span>
      </div>

      <h2 className="text-xl font-bold text-center mb-2">
        Thoát bài thi?
      </h2>

      <p className="text-sm text-gray-500 text-center leading-6 mb-6">
        M có chắc chắn muốn thoát bài thi không?
        Những câu trả lời chưa được nộp có thể bị mất.
      </p>

      <div className="flex gap-3">
        <button
          onClick={() => setShowExitConfirm(false)}
          className="flex-1 py-3 border border-gray-300
            rounded-xl text-sm font-medium hover:bg-gray-100"
        >
          Tiếp tục làm bài
        </button>

        <button
          onClick={handleExit}
          className="flex-1 py-3 bg-[#062962] text-white
            rounded-xl text-sm font-medium hover:bg-blue-900"
        >
          Thoát bài thi
        </button>
      </div>
    </div>
  </div>
)}

{/* POPUP XÁC NHẬN NỘP BÀI */}
{showSubmitConfirm && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center
      bg-black/50 p-4"
    onClick={() => setShowSubmitConfirm(false)}
  >
    <div
      className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-12 h-12 rounded-full bg-blue-100
        flex items-center justify-center mx-auto mb-4">
        <span className="text-[#062962] text-2xl">?</span>
      </div>

      <h2 className="text-xl font-bold text-center mb-2">
        Xác nhận nộp bài?
      </h2>

      <p className="text-sm text-gray-500 text-center leading-6 mb-4">
        M có chắc chắn muốn nộp bài thi không?
        Sau khi nộp, m sẽ không thể tiếp tục chỉnh sửa câu trả lời.
      </p>

      <div className="bg-gray-50 rounded-xl p-4 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Đã trả lời</span>
          <span className="font-semibold text-[#062962]">
            {totalAnswered} / 40 câu
          </span>
        </div>

        <div className="w-full h-2 bg-gray-200 rounded-full mt-3">
          <div
            className="h-2 bg-[#062962] rounded-full transition-all"
            style={{ width: `${(totalAnswered / 40) * 100}%` }}
          />
        </div>

        <p className="text-xs text-gray-500 mt-2">
          Còn {40 - totalAnswered} câu chưa trả lời.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => setShowSubmitConfirm(false)}
          className="flex-1 py-3 border border-gray-300
            rounded-xl text-sm font-medium hover:bg-gray-100"
        >
          Kiểm tra lại
        </button>

        <button
          onClick={handleSubmit}
          className="flex-1 py-3 bg-[#062962] text-white
            rounded-xl text-sm font-medium hover:bg-blue-900"
        >
          Xác nhận nộp
        </button>
      </div>
    </div>
  </div>
)}
    </div>
    
  );
}
