import { useState } from "react";
import {
    BookOpen,
    Clock,
    Grid2X2,
    Headphones,
    MessageSquare,
    Mic,
    PenLine,
    Users
} from "lucide-react";
import TestDetailPage from "./TestDetailPage";
export default function TestListPage() {
    const skills = [
        { label: "Tất cả các kỹ năng", icon: Grid2X2 },
        { label: "Listening", icon: Headphones },
        { label: "Reading", icon: BookOpen },
        { label: "Writing", icon: PenLine },
        { label: "Speaking", icon: Mic }
    ];
    const [selectedSkill, setSelectedSkill] = useState("Tất cả các kỹ năng");

    const [isOpen, setIsOpen] = useState(false);
    
    const skillNames = ["Listening", "Reading", "Writing", "Speaking"];
    const exams = Array.from({ length: 40 }, (_, index) => {
        const skill = skillNames[Math.floor(index / 10)];
        return {
            id: index + 1,
            collection: "IELTS Collection 1",
            name: `${skill} Test ${index - Math.floor(index / 10) * 10 + 1}`,
            skill,
            duration: skill === "Speaking" ? "15 phút" : skill === "Writing" ? "60 phút" : "40 phút",
            people: "35678",
            comment: "406",
            parts: skill === "Listening" ? 4 : skill === "Speaking" ? 3 : 3,
            questions: skill === "Speaking" ? 3 : 40,
            tags: ["#IELTS Academic", `#${skill}`]
        };
    });
    type Exam = {
        id: number;
        collection: string;
        name: string;
        duration: string;
        people: string;
        comment: string;
        skill: string;
        parts: number;
        questions: number;
        tags: string[];
    };
    const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const handleSearch = ()=>{
        setSearchQuery(searchTerm.trim());
        setCurrentPage(1);
    }
    const filteredExams = exams.filter((exam) => {
        const matchesSearch = exam.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesSkill =
            selectedSkill === "Tất cả các kỹ năng" || exam.skill === selectedSkill;
        return matchesSearch && matchesSkill;
    });

    const handleOpenPopup = (exam : Exam) => {
        setSelectedExam(exam);
        setIsOpen(true);
        };
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;
    const totalPages = Math.max(1, Math.ceil(filteredExams.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentExams = filteredExams.slice(
        startIndex,
        startIndex + itemsPerPage
    );

    const changeSkill = (skill: string) => {
        setSelectedSkill(skill);
        setCurrentPage(1);
    };

  return (
    <div className="min-h-screen bg-gray-50">
        <TestDetailPage
            isOpen={isOpen}
            selectedExam={selectedExam}
            onClose={() => setIsOpen(false)}
        />
      <div className="mx-auto max-w-6xl px-4">
      <h2 className="pt-6 text-xl sm:pt-8 sm:text-2xl font-bold">Thư viện đề thi IELTS</h2>
      <p className="pt-2 text-sm sm:text-base text-gray-500">Luyện tập với kho đề IELTS, tự chọn phần thi và thời gian phù hợp với bạn.</p>
      <div className="pt-6 flex flex-wrap gap-2 sm:gap-3 lg:pt-8">
        {skills.map(({ label, icon: Icon })=>(
            <button
                    key={label}
                    type="button"
                    className={`flex items-center justify-center gap-2 px-4 py-3 sm:px-4 text-sm border rounded-2xl cursor-pointer ${selectedSkill === label ? "bg-[#062962] text-white" : "border-gray-500 hover:bg-[#062962] hover:text-white"}`}
                    onClick={() => changeSkill(label)}
                    >
                    <Icon size={20} />
                    {label}
            </button>
        ))}
      </div>
      <div className="py-5 sm:py-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
        <form 
            onSubmit={(e)=>{
                e.preventDefault();
                handleSearch();
            }}
            className="w-full sm:flex-1 flex items-center bg-gray-200 border border-gray-500 rounded-lg px-4 transition-colors focus-within:border-gray-300">
            <input type="text" placeholder="Tìm kiếm tên đề thi..." value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} className="w-full py-3 bg-gray-200 text-gray-800 rounded-lg focus:outline-none"/>
            <button type="submit" className="cursor-pointer">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24" 
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
            </svg>
            </button>
        </form>
            <select name="" id="" className="px-4 py-3 border border-gray-500 rounded-lg w-full sm:w-48">
                <option value="">Mới nhất</option>
            </select>
        
        
      </div>
      <p className="pt-2 text-sm text-gray-500">
        Hiển thị {filteredExams.length === 0 ? 0 : startIndex + 1}–
        {Math.min(startIndex + itemsPerPage, filteredExams.length)} trong {filteredExams.length} đề thi
      </p>

      <div className="py-5 sm:py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
        {currentExams.map((exam) => (
          <div key={exam.id} className="min-w-0 border border-gray-300 rounded-lg px-2 sm:px-5 py-3 sm:py-5 shadow-sm">
            <h2 className="text-base sm:text-lg font-bold">{exam.collection}</h2>
            <h2 className="text-base sm:text-lg font-bold">{exam.name}</h2>

            <div className="flex flex-wrap items-center gap-2 mt-3 text-sm text-gray-500">
                <Clock size={20} />
                <p>{exam.duration}</p>
                <span>|</span>
                <Users size={20} />
                <p>{exam.people}</p>
            </div>

            <div className="pt-1 flex items-center gap-1 text-sm text-gray-500">
                <MessageSquare size={20} />
                <p>{exam.comment}</p>
            </div>

            <div className="flex gap-2 mt-3">
                <p>{exam.parts} phần thi</p>
                <span>|</span>
                <p>{exam.questions} câu hỏi</p>
            </div>

            <div className="flex flex-wrap gap-2 mt-3 text-gray-500">
                {exam.tags.map((tag) => (
                    <p key={tag} className="p-1 border border-gray-200 bg-gray-100 rounded-lg text-sm">
                        {tag}
                    </p>
                ))}
            </div>

            <div className="mt-4">
                <button 
                    className="w-full p-4 text-black font-bold border border-gray-500 rounded-lg cursor-pointer hover:text-white hover:bg-[#062962]"
                    onClick={() => handleOpenPopup(exam)}
                >
                    Chi tiết
                </button>
            </div>
          </div>
        ))}
      </div>
      </div>
      <div className="pt-4 flex flex-wrap justify-center items-center gap-2 pb-10">
          <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40"
              >Trước</button>

          {Array.from({ length: totalPages }, (_, index) => (
              <button
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  className={`px-4 py-2 border rounded-lg ${
                      currentPage === index + 1
                          ? "bg-[#062962] text-white"
                          : "bg-white text-black hover:bg-gray-200"
                  }`}
              >
                  {index + 1}
              </button>
          ))}

          <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-4 py-2 border rounded-lg disabled:opacity-40"
          >Sau</button>
      </div>
      
    </div>
  );
}
