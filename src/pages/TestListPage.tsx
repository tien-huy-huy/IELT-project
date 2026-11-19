import { useState } from "react";
import TestDetailPage from "./TestDetailPage";
export default function TestListPage() {
    const skills = [
        "Tất cả các kỹ năng",
        "Listening",
        "Reading",
        "Writting",
        "Speaking"
    ];
    const [selectedSkill, setSelectedSkill] = useState("Tất cả các kỹ năng");

    const [isOpen, setIsOpen] = useState(false);
    
    const exams = Array.from({length: 32}, (_, index)=>({
        id: index + 1,
        collection: "IELTS Collection 1",
        name: `Listening Test ${index + 1}`,
        duration: "40 phút",
        people: "35678",
        comment: "406",
        parts: 4,
        questions: 40,
        tags: ["#IELTS Academic", "#Listening"]
    }))
    type Exam = {
        id: number;
        collection: string;
        name: string;
        duration: string;
        people: string;
        comment: string;
        parts: number;
        questions: number;
        tags: string[];
    };
    const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const handleSearch = ()=>{
        setSearchQuery(searchTerm.trim());
    }
    const filterExams = exams.filter((exam)=>exam.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const handleOpenPopup = (exam : Exam) => {
        setSelectedExam(exam);
        setIsOpen(true);
        };
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;
    const totalPages = Math.ceil(exams.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentExams = exams.slice(
        startIndex,
        startIndex + itemsPerPage
    );

  return (
    <div className="min-h-screen bg-gray-50">
        <TestDetailPage
            isOpen={isOpen}
            selectedExam={selectedExam}
            onClose={() => setIsOpen(false)}
        />
      <h2 className="px-19 pt-8 text-2xl font-bold">Thư viện đề thi IELTS</h2>
      <p className="px-19 pt-2 text-gray-500">Luyện tập với kho đề IELTS, tự chọn phần thi và thời gian phù hợp với bạn.</p>
      <div className="px-19 pt-8 flex flex-row gap-4">
        {skills.map((skill)=>(
            <button 
                    key ={skill}
                    type="button" 
                    className={`px-5 py-2 border rounded-2xl cursor-pointer ${selectedSkill === skill ? "bg-[#062962] text-white" : "border-gray-500 hover:bg-[#062962] hover:text-white"}`}                    
                    onClick={()=> setSelectedSkill(skill)}
                    >{skill}</button>
        ))}
      </div>
      <div className="px-19 py-6 flex flex-row gap-4">
        <form 
            onSubmit={(e)=>{
                e.preventDefault();
                handleSearch();
            }}
            className="w-4/5 flex items-center bg-gray-200 border border-gray-500 rounded-lg px-4">
            <input type="text" placeholder="Tìm kiếm tên đề thi..." value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} className="w-full py-3 bg-gray-200 text-gray-800 rounded-lg"/>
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
            <select name="" id="" className="px-4 py-3 border border-gray-500 rounded-lg w-1/5 ">
                <option value="">Mới nhất</option>
            </select>
        
        
      </div>
      <p className="px-19 pt-2 text-gray-500">Hiển thị 8 trong 32 đề thi</p>

      <div className="px-19 py-8 grid grid-cols-4 gap-4">
        {currentExams.map((exam) => (
          <div key={exam.id} className="border border-gray-300 rounded-lg px-5 py-5 shadow-sm">
            <h2 className="text-lg font-bold">{exam.collection}</h2>
            <h2 className="text-lg font-bold">{exam.name}</h2>

            <div className="flex gap-2 mt-3 text-gray-500">
                <p>{exam.duration}</p>
                <span>|</span>
                <p>{exam.people}</p>
            </div>

            <div className="flex text-gray-500">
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
      <div className="pt-4 flex justify-center items-center gap-3 pb-10">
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
