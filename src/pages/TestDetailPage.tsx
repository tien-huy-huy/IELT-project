import { useNavigate } from "react-router-dom";
import { Lightbulb } from "lucide-react";
type Exam = {
    id: number;
    collection: string;
    name: string;
    skill: string;
    duration: string;
    people: string;
    comment: string;
    parts: number;
    questions: number;
    tags: string[];
};

type TestDetailPageProps = {
    isOpen: boolean;
    selectedExam: Exam | null;
    onClose: () => void;
};
export default function TestDetailPage({ isOpen, selectedExam, onClose }: TestDetailPageProps) {
  const navigate = useNavigate();

  const parts =[
        "Toàn bộ đề thi (3 phần - 40 câu hỏi)",
        "Part 1 (13 câu hỏi)",
        "Part 2 (13 câu hỏi)",
        "Part 3 (14 câu hỏi)",
    ]
  if (!isOpen || !selectedExam) {
        return null;
    }

  return <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
            onClick={onClose}>
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
            <div className="bg-white w-[500px] p-6 rounded-xl shadow-lg" onClick={(e)=>e.stopPropagation()}>
                
                <div className="border-b">
                    <h2 className="text-2xl font-bold mb-4">Chế độ luyện tập</h2>
                    <p className="flex items-center gap-2 pt-1 pb-3 text-sm text-gray-500">
                        <Lightbulb size={40} />
                        Chế độ luyện tập giúp cải thiện độ chính xác và thời gian làm bài cho từng phần thi.
                    </p>
                </div>
                
                <div className="border-b">
                    <h4 className="pt-3 font-bold">{selectedExam.collection} {selectedExam.name}</h4>
                    <p className="pb-3 text-sm text-gray-500">IELTS Academic - {selectedExam.skill} - {selectedExam.parts} phần thi - {selectedExam.questions} câu hỏi</p>
                </div>
                <div className="py-3">
                    <h6 className="font-bold">1. Chọn phần thi bạn muốn luyện tập: </h6>
                    <div className="flex flex-col">
                         {parts.map((part)=>(
                            <label key={part} className="flex items-center gap-2 py-0.5">
                                <input type="checkbox" />
                                <span>{part}</span>
                            </label>
                        ))}
                    </div>
                </div>
                
                <div>
                    <h6 className="font-bold">2. Chọn thời gian làm bài: </h6>
                    <select name="" id="" className="p-2 w-full border border-gray-500 rounded-sm">
                        <option value="">Không giới hạn</option>
                    </select>
                </div>
                <button
                    onClick={() => {
                      navigate(`/exam/${selectedExam.id}`, { state: { selectedExam } });
                      onClose();
                    }}
                    className="w-full mt-5 px-5 py-2 bg-[#062962] text-white rounded-lg cursor-pointer">
                    Bắt đầu làm bài
                </button>

            </div>
        </div>
      
  </div>;
}
