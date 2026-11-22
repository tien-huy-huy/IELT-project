import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lightbulb } from "lucide-react";
import { testService } from "@/services/testService";
import type { TCategory, TSkill, TTestDetail } from "@/type/test";

// Only the fields this popup needs, TestListPage's Exam type already has them.
type Exam = {
    id: number;
    testId: string; // the real backend id, used for GET /test/:testId
    collection: string;
    name: string;
    duration: string;
    people: string;
    comment: string;
    parts: number;
    answeredQuestions: number;
    totalQuestions: number;
    tags: string[];
};

type TestDetailPageProps = {
    isOpen: boolean;
    selectedExam: Exam | null;
    onClose: () => void;
};

type TPart = TTestDetail["parts"][number];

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

// MULTIPLE_CHOICE -> "Multiple choice"
const formatQuestionType = (type: string) => {
    const text = type.replace(/_/g, " ").toLowerCase();
    return text.charAt(0).toUpperCase() + text.slice(1);
};

// _count.questions of every question group, added up
const countPartQuestions = (part: TPart) =>
    part.questionGroups.reduce((sum, group) => sum + group._count.questions, 0);

const getPartQuestionTypes = (part: TPart) =>
    Array.from(new Set(part.questionGroups.map((group) => formatQuestionType(group.questionType))));

type TimeMode = "duration" | "unlimited";

export default function TestDetailPage({ isOpen, selectedExam, onClose }: TestDetailPageProps) {
    const navigate = useNavigate();

    const [detail, setDetail] = useState<TTestDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedPartIds, setSelectedPartIds] = useState<string[]>([]);
    const [timeMode, setTimeMode] = useState<TimeMode>("duration");

    const testId = selectedExam?.testId;

    // GET /test/:testId every time the popup is opened for a test
    useEffect(() => {
        if (!isOpen || !testId) return;

        let ignore = false; // drops the answer of an older request that finishes late
        const loadDetail = async () => {
            setLoading(true);
            setError("");
            setDetail(null);
            try {
                const res = await testService.getTestById(testId);
                if (ignore) return;
                const data = res.data;
                setDetail(data);
                // default = the full test, and the test's own duration when it has one
                setSelectedPartIds(data.parts.map((part) => part.id));
                setTimeMode(data.durationMinutes ? "duration" : "unlimited");
            } catch (err) {
                if (ignore) return;
                setError(err instanceof Error ? err.message : "Không thể tải chi tiết đề thi. Vui lòng thử lại.");
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        loadDetail();
        return () => {
            ignore = true;
        };
    }, [isOpen, testId]);

    const parts = useMemo(
        () => [...(detail?.parts ?? [])].sort((a, b) => a.partNo - b.partNo),
        [detail]
    );
    const totalQuestions = useMemo(
        () => parts.reduce((sum, part) => sum + countPartQuestions(part), 0),
        [parts]
    );
    const selectedQuestions = useMemo(
        () =>
            parts
                .filter((part) => selectedPartIds.includes(part.id))
                .reduce((sum, part) => sum + countPartQuestions(part), 0),
        [parts, selectedPartIds]
    );

    // Latest attempt of the logged-in user. While it is IN_PROGRESS the user continues it,
    // so the part / time choices are locked.
    const progress = detail?.progress ?? null;
    const isResuming = progress?.status === "IN_PROGRESS";

    const isFullTest = !isResuming && parts.length > 0 && selectedPartIds.length === parts.length;

    if (!isOpen || !selectedExam) {
        return null;
    }

    const durationMinutes = detail?.durationMinutes ?? null;

    const togglePart = (partId: string) => {
        setSelectedPartIds((current) =>
            current.includes(partId) ? current.filter((id) => id !== partId) : [...current, partId]
        );
    };

    // ticking the full test selects every part, ticking it again clears them
    const toggleFullTest = () => {
        setSelectedPartIds(isFullTest ? [] : parts.map((part) => part.id));
    };

    const handleStart = () => {
        if (!detail) return;

        if (isResuming && progress) {
            // continue the unfinished attempt, the exam page loads its own saved parts / answers
            navigate(`/exam/${selectedExam.id}`, {
                state: {
                    selectedExam,
                    isResuming: true,
                    attemptId: progress.id,
                    currentPartNo: progress.currentPartNo
                }
            });
            onClose();
            return;
        }

        if (selectedPartIds.length === 0) return;
        const chosenParts = parts.filter((part) => selectedPartIds.includes(part.id));
        navigate(`/exam/${selectedExam.id}`, {
            state: {
                selectedExam,
                isFullTest,
                selectedPartIds: chosenParts.map((part) => part.id),
                selectedPartNos: chosenParts.map((part) => part.partNo),
                // null = unlimited
                timeLimitMinutes: timeMode === "duration" ? durationMinutes : null
            }
        });
        onClose();
    };

    const headerInfo = detail
        ? `${categoryLabel[detail.category]} - ${skillLabel[detail.skill]} - ${parts.length} phần thi - ${totalQuestions} câu hỏi`
        : `${selectedExam.collection} - ${selectedExam.parts} phần thi - ${selectedExam.totalQuestions} câu hỏi`;

    return <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
            onClick={onClose}>
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
            <div className="bg-white w-[500px] max-w-[95vw] max-h-[90vh] overflow-y-auto p-6 rounded-xl shadow-lg" onClick={(e)=>e.stopPropagation()}>

                <div className="border-b">
                    <h2 className="text-2xl font-bold mb-4">Chế độ luyện tập</h2>
                    <p className="flex items-center gap-2 pt-1 pb-3 text-sm text-gray-500">
                        <Lightbulb size={40} />
                        Chế độ luyện tập giúp cải thiện độ chính xác và thời gian làm bài cho từng phần thi.
                    </p>
                </div>

                <div className="border-b">
                    <h4 className="pt-3 font-bold">{selectedExam.collection} {selectedExam.name}</h4>
                    <p className="pb-3 text-sm text-gray-500">{headerInfo}</p>
                </div>

                {loading && <p className="py-6 text-center text-gray-500">Đang tải chi tiết đề thi...</p>}
                {error && <p className="py-6 text-center text-red-600">{error}</p>}

                {detail && !loading && !error && (
                    <>
                        <div className="py-3">
                            <h6 className="font-bold">1. Chọn phần thi bạn muốn luyện tập: </h6>
                            <div className="flex flex-col">
                                {/* first option = the whole test */}
                                <label className={`flex items-center gap-2 py-0.5 font-semibold ${isResuming ? "text-gray-400 cursor-not-allowed" : ""}`}>
                                    <input
                                        type="checkbox"
                                        checked={isFullTest}
                                        disabled={isResuming}
                                        onChange={toggleFullTest}
                                    />
                                    <span>
                                        Toàn bộ đề thi ({parts.length} phần - {totalQuestions} câu hỏi)
                                    </span>
                                </label>
                                {parts.map((part) => {
                                    const types = getPartQuestionTypes(part);
                                    return (
                                        <label key={part.id} className={`flex items-start gap-2 py-0.5 ${isResuming ? "text-gray-400 cursor-not-allowed" : ""}`}>
                                            <input
                                                type="checkbox"
                                                className="mt-1.5"
                                                checked={!isResuming && selectedPartIds.includes(part.id)}
                                                disabled={isResuming}
                                                onChange={() => togglePart(part.id)}
                                            />
                                            <span>
                                                Part {part.partNo}{part.title ? ` - ${part.title}` : ""} ({countPartQuestions(part)} câu hỏi)
                                                {types.length > 0 && (
                                                    <span className="block text-sm text-gray-500">{types.join(", ")}</span>
                                                )}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                            {parts.length === 0 && (
                                <p className="text-sm text-gray-500">Đề thi này chưa có phần thi nào.</p>
                            )}
                        </div>

                        <div>
                            <h6 className="font-bold">
                                2. {isResuming ? "Thời gian làm bài:" : "Chọn thời gian làm bài:"}
                            </h6>
                            {isResuming ? (
                                // continuing an attempt: plain text, nothing to choose
                                <p className="py-2 text-gray-700">
                                    {durationMinutes ? `${durationMinutes} phút` : "Không giới hạn"}
                                </p>
                            ) : (
                                <select
                                    value={timeMode}
                                    onChange={(e) => setTimeMode(e.target.value as TimeMode)}
                                    className="p-2 w-full border border-gray-500 rounded-sm"
                                >
                                    {durationMinutes ? (
                                        <option value="duration">{durationMinutes} phút (thời gian của đề)</option>
                                    ) : null}
                                    <option value="unlimited">Không giới hạn</option>
                                </select>
                            )}
                        </div>

                        {isResuming && progress ? (
                            <p className="mt-3 text-sm font-semibold text-[#062962]">
                                Đang làm dở · Part {progress.currentPartNo} · đã trả lời {progress.answeredCount}/{progress.totalQuestions ?? totalQuestions} câu hỏi
                            </p>
                        ) : (
                            <p className="mt-3 text-sm text-gray-500">
                                Đã chọn {selectedPartIds.length}/{parts.length} phần · {selectedQuestions} câu hỏi
                            </p>
                        )}
                    </>
                )}

                <button
                    onClick={handleStart}
                    disabled={!detail || loading || (!isResuming && selectedPartIds.length === 0)}
                    className="w-full mt-5 px-5 py-2 bg-[#062962] text-white rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                    {isResuming ? "Tiếp tục làm bài" : "Bắt đầu làm bài"}
                </button>

            </div>
        </div>

  </div>;
}
