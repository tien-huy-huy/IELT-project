import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen,
    Clock,
    Grid2X2,
    Headphones,
    Mic,
    PenLine
} from "lucide-react";
import TestDetailPage from "./TestDetailPage";
import testService from "@/services/testService";
import { getCookie } from "@/utils/cookies";
export default function TestListPage() {
    const navigate = useNavigate();
    const skills = [
        { label: "Tất cả các kỹ năng", icon: Grid2X2 },
        { label: "Listening", icon: Headphones },
        { label: "Reading", icon: BookOpen },
        { label: "Writing", icon: PenLine },
        { label: "Speaking", icon: Mic }
    ];
    const [selectedSkill, setSelectedSkill] = useState("Tất cả các kỹ năng");

    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    type Exam = {
        id: number;
        collection: string;
        name: string;
        duration: string;
        skill: string;
        parts: number;
        questions: number;
    };
    const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
    const [apiExams, setApiExams] = useState<Exam[]>([]);
    const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalTests, setTotalTests] = useState(0);

    const [searchTerm, setSearchTerm] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    // Gọi API GET /test theo kỹ năng và phân trang chuẩn
    useEffect(() => {
        setIsLoading(true);
        const skillParam = selectedSkill === "Tất cả các kỹ năng" ? undefined : selectedSkill.toLowerCase();
        testService.getStudentTests({
            skill: skillParam,
            page: currentPage,
            limit: 12,
            search: searchQuery || undefined,
            sort: sortOrder === 'oldest' ? 'oldest' : 'newest'
        }).then((res: any) => {
            const data = res?.data || res;
            if (Array.isArray(data)) {
                const mapped: Exam[] = data.map((t: any) => ({
                    id: Number(t.id),
                    collection: t.category === 'GENERAL_TRAINING' ? 'IELTS General' : 'IELTS Academic',
                    name: t.title,
                    skill: t.skill || 'Listening',
                    duration: `${t.durationMinutes || 30} phút`,
                    parts: t.partsCount || 4,
                    questions: t.totalQuestions || t.questionsCount || 40,
                }));
                setApiExams(mapped);
                if (res?.pagination) {
                    setTotalPages(res.pagination.totalPages || 1);
                    setTotalTests(res.pagination.total || mapped.length);
                }
            } else {
                setApiExams([]);
            }
        }).catch(() => {
            setApiExams([]);
        })
            .finally(() => setIsLoading(false));
    }, [selectedSkill, currentPage, searchQuery, sortOrder]);

    const handleSearch = () => {
        setSearchQuery(searchTerm.trim());
        setCurrentPage(1);
    };

    const handleOpenPopup = (exam: Exam) => {
        const token = getCookie("accessToken");
        if (!token) {
            navigate("/login");
            return;
        }
        setSelectedExam(exam);
        setIsOpen(true);
    };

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
                    {skills.map(({ label, icon: Icon }) => (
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
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSearch();
                        }}
                        className="w-full sm:flex-1 flex items-center bg-gray-200 border border-gray-500 rounded-lg px-4 transition-colors focus-within:border-gray-300">
                        <input type="text" placeholder="Tìm kiếm tên đề thi..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full py-3 bg-gray-200 text-gray-800 rounded-lg focus:outline-none" />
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
                    <select
                        value={sortOrder}
                        onChange={(e) => {
                            setSortOrder(e.target.value as "newest" | "oldest");
                            setCurrentPage(1);
                        }}
                        className="px-4 py-3 border border-gray-500 rounded-lg w-full sm:w-48 bg-white cursor-pointer focus:outline-none"
                    >
                        <option value="newest">Mới nhất</option>
                        <option value="oldest">Cũ nhất</option>
                    </select>


                </div>
                <p className="pt-2 text-sm text-gray-500">
                    Hiển thị: {totalTests} đề
                </p>

                {isLoading && (
                    <p className="py-12 text-center text-gray-500 font-medium">Đang tải danh sách đề thi...</p>
                )}

                {!isLoading && apiExams.length === 0 && (
                    <p className="py-12 text-center text-gray-500 font-medium">Không tìm thấy đề thi nào phù hợp với bộ lọc.</p>
                )}

                <div className="py-5 sm:py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
                    {apiExams.map((exam) => (
                        <div key={exam.id} className="min-w-0 border border-gray-300 rounded-lg px-4 sm:px-5 py-4 sm:py-5 flex flex-col justify-between bg-white">
                            <div>
                                {exam.collection ? (
                                    <p className="text-xs text-gray-500 font-medium">{exam.collection}</p>
                                ) : null}
                                <h2 className="text-base sm:text-lg font-bold text-gray-900 mt-1">{exam.name}</h2>

                                <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                                    <Clock size={18} />
                                    <span>{exam.duration}</span>
                                </div>

                                <div className="mt-2 text-sm text-gray-600">
                                    <span>{exam.parts} phần thi</span>
                                    <span className="mx-1.5">·</span>
                                    <span>{exam.questions} câu hỏi</span>
                                </div>
                            </div>

                            <div className="mt-5">
                                <button
                                    type="button"
                                    className="w-full py-2.5 text-[#062962] font-semibold border border-gray-400 rounded-lg cursor-pointer hover:text-white hover:bg-[#062962] transition text-sm"
                                    onClick={() => handleOpenPopup(exam)}
                                >
                                    Làm bài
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
                    className="px-4 py-2 border rounded-lg disabled:opacity-40 cursor-pointer"
                >Trước</button>

                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentPage(index + 1)}
                        className={`px-4 py-2 border rounded-lg cursor-pointer ${currentPage === index + 1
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
                    className="px-4 py-2 border rounded-lg disabled:opacity-40 cursor-pointer"
                >Sau</button>
            </div>

        </div>
    );
}
