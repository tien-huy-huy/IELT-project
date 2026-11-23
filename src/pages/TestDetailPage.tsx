import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X } from "lucide-react";
import testService from "@/services/testService";
import { getCookie } from "@/utils/cookies";

type Exam = {
  id: number;
  collection: string;
  name: string;
  skill: string;
  duration: string;
  parts: number;
  questions: number;
};

type TestDetailPageProps = {
  isOpen?: boolean;
  selectedExam?: Exam | null;
  onClose?: () => void;
};

export default function TestDetailPage({
  isOpen = true,
  selectedExam = null,
  onClose,
}: TestDetailPageProps) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loadedExam, setLoadedExam] = useState<Exam | null>(null);

  // Nếu truy cập qua URL /tests/:id mà không truyền selectedExam
  useEffect(() => {
    if (!selectedExam && id) {
      testService
        .getTestById(id)
        .then((res: any) => {
          const t = res?.data || res;
          if (t) {
            setLoadedExam({
              id: Number(t.id),
              collection: t.category === "GENERAL_TRAINING" ? "IELTS General" : "IELTS Academic",
              name: t.title,
              skill: t.skill || "Listening",
              duration: `${t.durationMinutes || 30} phút`,
              parts: t.parts?.length || 4,
              questions: t.questionsCount || 40,
            });
          }
        })
        .catch(() => { });
    }
  }, [selectedExam, id]);

  const exam = selectedExam || loadedExam;

  // Nếu đóng hoặc chưa có đề thì không hiển thị
  if (!isOpen || !exam) {
    return null;
  }

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate("/tests");
    }
  };

  const skillLower = (exam.skill || "").toLowerCase();
  const parts =
    skillLower === "listening"
      ? [
        "Toàn bộ đề thi (4 phần - 40 câu hỏi)",
        "Part 1 (10 câu hỏi)",
        "Part 2 (10 câu hỏi)",
        "Part 3 (10 câu hỏi)",
        "Part 4 (10 câu hỏi)",
      ]
      : skillLower === "writing"
        ? [
          "Toàn bộ bài thi (2 phần)",
          "Task 1 (Báo cáo biểu đồ - tối thiểu 150 từ)",
          "Task 2 (Tiểu luận - tối thiểu 250 từ)",
        ]
        : skillLower === "speaking"
          ? [
            "Toàn bộ bài thi (3 phần)",
            "Part 1 (Phỏng vấn ngắn)",
            "Part 2 (Thuyết trình theo chủ đề)",
            "Part 3 (Thảo luận chuyên sâu)",
          ]
          : [
            "Toàn bộ đề thi (3 phần - 40 câu hỏi)",
            "Part 1 (13 câu hỏi)",
            "Part 2 (13 câu hỏi)",
            "Part 3 (14 câu hỏi)",
          ];

  return (
    <div
      className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white w-full max-w-[500px] p-6 rounded-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-900">Chế độ luyện tập</h2>
        </div>

        <div className="border-b py-3">
          <h4 className="font-bold text-gray-900">
            {exam.name}
          </h4>
          <p className="pt-1 text-sm text-gray-500">
            {exam.collection ? `${exam.collection} · ` : ''}{exam.skill} · {exam.parts} phần thi · {exam.questions} câu hỏi
          </p>
        </div>

        <div className="py-3">
          <h6 className="font-bold text-sm text-gray-800 mb-2">1. Chọn phần thi bạn muốn luyện tập:</h6>
          <div className="flex flex-col gap-1">
            {parts.map((part) => (
              <label key={part} className="flex items-center gap-2 py-0.5 text-sm cursor-pointer text-gray-700">
                <input type="checkbox" defaultChecked className="rounded text-[#062962]" />
                <span>{part}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h6 className="font-bold text-sm text-gray-800 mb-2">2. Chọn thời gian làm bài:</h6>
          <select className="p-2.5 w-full border border-gray-300 rounded-lg text-sm bg-gray-50">
            <option value="">Không giới hạn thời gian</option>
            <option value="standard">Thời gian chuẩn thi thật ({exam.duration})</option>
          </select>
        </div>

        <button
          onClick={() => {
            const token = getCookie("accessToken");
            if (!token) {
              navigate("/login");
              return;
            }
            if (skillLower === "listening") {
              navigate(`/exam/listening?testId=${exam.id}`);
            } else if (skillLower === "speaking") {
              navigate(`/exam/speaking?testId=${exam.id}`);
            } else if (skillLower === "writing") {
              navigate(`/exam/writing?testId=${exam.id}`);
            } else {
              navigate(`/exam/reading?testId=${exam.id}`, { state: { selectedExam: exam } });
            }
            handleClose();
          }}
          className="w-full mt-6 py-3 bg-[#062962] hover:bg-[#0b3b84] text-white font-semibold rounded-xl cursor-pointer transition"
        >
          Bắt đầu làm bài
        </button>
      </div>
    </div>
  );
}
