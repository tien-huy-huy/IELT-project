import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
    BookOpen,
    Clock,
    Grid2X2,
    Headphones,
    Mic,
    PenLine
} from "lucide-react";
import TestDetailPage from "./TestDetailPage";
import { testService } from "@/services/testService";
import { TCategory, TSkill, TTestProgress, TTestSummary } from "@/type/test";

// `value` is what the backend expects in ?skill= (undefined = no filter)
const skills: { label: string; value?: TSkill; icon: LucideIcon }[] = [
    { label: "Tất cả các kỹ năng", icon: Grid2X2 },
    { label: "Listening", value: "LISTENING", icon: Headphones },
    { label: "Reading", value: "READING", icon: BookOpen },
    { label: "Writing", value: "WRITING", icon: PenLine },
    { label: "Speaking", value: "SPEAKING", icon: Mic }
];

const categoryLabel: Record<TCategory, string> = {
    ACADEMIC: "IELTS Academic",
    GENERAL_TRAINING: "IELTS General Training"
};

const skillLabel: Record<TSkill, string> = {
    LISTENING: "Listening",
    READING: "Reading",
    WRITING: "Writing",
    SPEAKING: "Speaking"
};

type Exam = {
    id: number;
    testId: string; // the real backend id, use this to call /test/:testId, /test/:testId/content ...
    collection: string;
    name: string;
    duration: string;
    people: string;
    comment: string;
    parts: number;
    oldtotalQuestions: number;
    totalQuestions: number;
    tags: string[];
    progress: TTestProgress | null;
};

// GET /test does not return people / comment / parts count, so those stay empty
// (the cards below do not show them). TestDetailPage can load /test/:testId for the parts.
const toExam = (test: TTestSummary): Exam => ({
    id: Number(test.id),
    testId: test.id,
    collection: categoryLabel[test.category],
    name: test.title,
    duration: test.durationMinutes ? `${test.durationMinutes} phút` : "—",
    people: "",
    comment: "",
    parts: test.partsCount,
    oldtotalQuestions: test.progress?.totalQuestions ?? 0,
    totalQuestions: test.totalQuestions,
    tags: [`#${categoryLabel[test.category]}`, `#${skillLabel[test.skill]}`],
    progress: test.progress
});

// progress is null when the user is logged out or has no attempt on this test yet
const progressText = (progress: TTestProgress | null, totalQuestions: number) => {
    if (!progress) {
        return `Chưa làm · ${totalQuestions} câu hỏi`;
    }
    switch (progress.status) {
        case "IN_PROGRESS":
            return `Đang làm · ${progress.answeredCount}/${totalQuestions} câu`;
        case "SUBMITTED":
            return `Đã nộp bài · ${progress.totalQuestions} câu hỏi`;
        case "GRADED":
            return progress.correctCount !== null && progress.totalQuestions !== null
                ? `Đã chấm · ${progress.correctCount}/${progress.totalQuestions} câu đúng`
                : "Đã chấm";
        default:
            return "Đã bỏ dở";
    }
};

export default function TestListPage() {
    const [selectedSkill, setSelectedSkill] = useState("Tất cả các kỹ năng");

    const [isOpen, setIsOpen] = useState(false);

    const [exams, setExams] = useState<Exam[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const handleSearch = () => {
        setSearchQuery(searchTerm.trim());
    }
    // The backend has no title search yet, so this only filters the tests of the page that is loaded
    const filterExams = exams.filter((exam) => exam.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const handleOpenPopup = (exam: Exam) => {
        setSelectedExam(exam);
        setIsOpen(true);
    };
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    // GET /test?page=&limit=&skill=  (runs again whenever the page or the skill filter changes)
    useEffect(() => {
        let ignore = false; // drops the answer of an older request that finishes late
        const skill = skills.find((item) => item.label === selectedSkill)?.value;

        const loadTests = async () => {
            setLoading(true);
            setError("");
            try {
                const res = await testService.getTests({ page: currentPage, limit: itemsPerPage, skill });
                if (ignore) return;
                setExams(res.data.map(toExam));
                setTotal(res.pagination?.total ?? res.data.length);
                setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1));
            } catch (err) {
                if (ignore) return;
                setError(err instanceof Error ? err.message : "Không thể tải danh sách đề thi. Vui lòng thử lại.");
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        loadTests();
        return () => {
            ignore = true;
        };
    }, [currentPage, selectedSkill]);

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
                            onClick={() => {
                                setSelectedSkill(label);
                                setCurrentPage(1);
                            }}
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
                    <select name="" id="" className="px-4 py-3 border border-gray-500 rounded-lg w-full sm:w-48">
                        <option value="">Mới nhất</option>
                    </select>


                </div>
                <p className="pt-2 text-sm text-gray-500">Hiển thị {filterExams.length} trong {total} đề thi</p>

                {loading && <p className="py-8 text-center text-gray-500">Đang tải đề thi...</p>}
                {error && <p className="py-8 text-center text-red-600">{error}</p>}
                {!loading && !error && filterExams.length === 0 && (
                    <p className="py-8 text-center text-gray-500">Không tìm thấy đề thi nào.</p>
                )}

                <div className="py-5 sm:py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
                    {filterExams.map((exam) => (
                        <div key={exam.testId} className="min-w-0 border border-gray-300 rounded-lg px-2 sm:px-5 py-3 sm:py-5 shadow-sm">
                            <h2 className="text-base sm:text-lg font-bold">{exam.collection}</h2>
                            <h2 className="text-base sm:text-lg font-bold">{exam.name}</h2>

                            <div className="flex flex-wrap items-center gap-2 mt-3 text-sm text-gray-500">
                                <Clock size={20} />
                                <p>{exam.duration}</p>
                            </div>

                            <p className="mt-3 text-sm font-semibold text-[#062962]">
                                {progressText(exam.progress, exam.totalQuestions)}
                            </p>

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
                        className={`px-4 py-2 border rounded-lg ${currentPage === index + 1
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
