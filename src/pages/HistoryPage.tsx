
import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Clock3, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import attemptService from '@/services/attemptService';

type AttemptHistoryItem = {
  attemptId: number;
  status?: string;
  title?: string;
  testTitle?: string;
  examTitle?: string;
  skill?: string;
  durationMinutes?: number;
  score?: number | string;
  bandScore?: number | string;
  overallBand?: number | string;
  correctAnswers?: number;
  totalQuestions?: number;
  startedAt?: string;
  submittedAt?: string;
  completedAt?: string;
  createdAt?: string;
  test?: {
    title?: string;
    skill?: string;
  };
};

type HistoryResponse =
  | AttemptHistoryItem[]
  | { data: AttemptHistoryItem[] };

// Dữ liệu mẫu để hiển thị giao diện
const sampleAttempts: AttemptHistoryItem[] = [
  {
    attemptId: 101,
    status: 'graded',
    testTitle: 'IELTS Academic - Reading Test 1',
    skill: 'reading',
    durationMinutes: 58,
    correctAnswers: 32,
    totalQuestions: 40,
    bandScore: 7,
    submittedAt: '2026-11-18T10:25:00',
  },
  {
    attemptId: 102,
    status: 'graded',
    testTitle: 'IELTS Academic - Listening Test 2',
    skill: 'listening',
    durationMinutes: 35,
    correctAnswers: 28,
    totalQuestions: 40,
    bandScore: 6.5,
    submittedAt: '2026-11-19T14:10:00',
  },
  {
    attemptId: 103,
    status: 'in_progress',
    testTitle: 'IELTS Academic - Reading Test 3',
    skill: 'reading',
    durationMinutes: 20,
    startedAt: '2026-11-20T09:40:00',
  },
  {
    attemptId: 104,
    status: 'graded',
    testTitle: 'IELTS Academic - Writing Test 1',
    skill: 'writing',
    durationMinutes: 60,
    bandScore: 6.5,
    submittedAt: '2026-11-21T09:40:00',
  },
  {
    attemptId: 105,
    status: 'graded',
    testTitle: 'IELTS Academic - Speaking Test 1',
    skill: 'speaking',
    durationMinutes: 15,
    bandScore: 7.5,
    submittedAt: '2026-11-22T08:30:00',
  },
];

const skillLabels: Record<string, string> = {
  listening: 'Listening',
  reading: 'Reading',
  writing: 'Writing',
  speaking: 'Speaking',
};

function getNormalizedStatus(status?: string) {
  return (status || '').toLowerCase();
}

function getAttemptTitle(attempt: AttemptHistoryItem) {
  return (
    attempt.testTitle ||
    attempt.examTitle ||
    attempt.title ||
    attempt.test?.title ||
    'Bài thi IELTS'
  );
}

function getAttemptSkill(attempt: AttemptHistoryItem) {
  const skill = (
    attempt.skill ||
    attempt.test?.skill ||
    ''
  ).toLowerCase();

  return (
    skillLabels[skill] ||
    (skill ? skill[0].toUpperCase() + skill.slice(1) : 'IELTS')
  );
}

function getAttemptStatus(status?: string) {
  const normalizedStatus = getNormalizedStatus(status);

  if (normalizedStatus === 'in_progress') {
    return {
      label: 'Đang làm',
      className: 'bg-amber-50 text-amber-700 ring-amber-200',
    };
  }

  if (['graded', 'submitted', 'completed'].includes(normalizedStatus)) {
    return {
      label: 'Đã hoàn thành',
      className: 'bg-green-50 text-green-700 ring-green-200',
    };
  }

  return {
    label: status || 'Chưa xác định',
    className: 'bg-gray-100 text-gray-600 ring-gray-200',
  };
}

function getAttemptScore(attempt: AttemptHistoryItem) {
  const band = attempt.overallBand ?? attempt.bandScore;

  if (band != null && band !== '') {
    return {
      label: 'Band',
      value: String(band),
    };
  }

  if (attempt.score != null && attempt.score !== '') {
    return {
      label: 'Điểm',
      value: `${attempt.score}${
        attempt.totalQuestions ? ` / ${attempt.totalQuestions}` : ''
      }`,
    };
  }

  if (attempt.correctAnswers != null) {
    return {
      label: 'Câu đúng',
      value: `${attempt.correctAnswers}${
        attempt.totalQuestions ? ` / ${attempt.totalQuestions}` : ''
      }`,
    };
  }

  return {
    label: 'Kết quả',
    value: 'Chưa có',
  };
}

function formatAttemptDate(attempt: AttemptHistoryItem) {
  const dateValue =
    attempt.submittedAt ||
    attempt.completedAt ||
    attempt.createdAt ||
    attempt.startedAt;

  if (!dateValue) return 'Chưa có thời gian';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Chưa có thời gian';
  }

  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default function HistoryPage() {
  const [attempts, setAttempts] = useState<AttemptHistoryItem[]>(sampleAttempts);
  const [isLoading, setIsLoading] = useState(true);
  const [isShowingSampleData, setIsShowingSampleData] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Lọc bài thi đã hoàn thành
  const completedAttempts = attempts.filter((attempt) =>
    ['graded', 'submitted', 'completed'].includes(
      getNormalizedStatus(attempt.status)
    )
  );

  // Tính thời gian luyện tập
  const totalPracticeMinutes = completedAttempts.reduce(
    (total, attempt) => total + (attempt.durationMinutes ?? 0),
    0
  );

  const practiceTime =
    totalPracticeMinutes >= 60
      ? `${Math.floor(totalPracticeMinutes / 60)} giờ ${
          totalPracticeMinutes % 60
        } phút`
      : `${totalPracticeMinutes} phút`;

  // Lấy lịch sử từ API
  useEffect(() => {
    let isCurrent = true;

    const loadHistory = async () => {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const response = (await attemptService.getHistory()) as HistoryResponse;

        const data = Array.isArray(response)
          ? response
          : response?.data;

        if (!Array.isArray(data)) {
          throw new Error('Dữ liệu lịch sử trả về không hợp lệ.');
        }

        if (isCurrent) {
          if (data.length > 0) {
            setAttempts(data);
            setIsShowingSampleData(false);
          } else {
            setAttempts(sampleAttempts);
            setIsShowingSampleData(true);
          }
        }
      } catch (error) {
        if (isCurrent) {
          setAttempts(sampleAttempts);
          setIsShowingSampleData(true);

          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Không thể tải lịch sử làm bài.'
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    void loadHistory();

    return () => {
      isCurrent = false;
    };
  }, [refreshKey]);

  return (
    <div className="min-h-[70vh] bg-gray-50 text-gray-800">
      <div className="mx-auto max-w-6xl px-4 py-5 md:py-8">
        <div className="space-y-5">

          {/* Tiêu đề và thống kê */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

              <div className="flex items-start gap-4">
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#062962] sm:flex">
                  <History size={24} />
                </div>

                <div>
                  <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                    Lịch sử làm bài
                  </h1>

                  <p className="mt-2 text-sm leading-6 text-gray-500 sm:text-base">
                    Theo dõi các bài thi đã làm và xem lại kết quả của từng lần luyện tập.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:w-[340px] md:shrink-0">
                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-xs text-gray-500 sm:text-sm">
                    Số bài đã làm
                  </p>
                  <p className="mt-1 text-xl font-bold text-[#062962] sm:text-2xl">
                    {completedAttempts.length}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-xs text-gray-500 sm:text-sm">
                    Thời gian luyện
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#062962] sm:text-xl">
                    {practiceTime}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Danh sách bài thi */}
          <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                Kết quả các bài thi
              </h2>

              <span className="text-sm text-gray-500">
                {attempts.length} bài thi
              </span>
            </div>

            {/* Trạng thái tải dữ liệu */}
            {isLoading && (
              <p className="mb-4 text-sm text-gray-500">
                Đang tải lịch sử làm bài...
              </p>
            )}

            {/* Thông báo dữ liệu mẫu */}
            {isShowingSampleData && (
              <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                Đang hiển thị dữ liệu mẫu minh họa.
                {errorMessage && (
                  <p className="mt-1 text-blue-600">
                    Không thể tải dữ liệu thật: {errorMessage}
                  </p>
                )}
              </div>
            )}

            {/* Danh sách */}
            {!isLoading && attempts.length > 0 && (
              <div className="space-y-3">
                {attempts.map((attempt) => {
                  const status = getAttemptStatus(attempt.status);
                  const score = getAttemptScore(attempt);

                  const isInProgress =
                    getNormalizedStatus(attempt.status) === 'in_progress';

                  return (
                    <article
                      key={attempt.attemptId}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4 transition-colors hover:border-[#062962]/40 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        {/* Thông tin bài thi */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#062962]">
                              {getAttemptSkill(attempt)}
                            </span>

                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${status.className}`}
                            >
                              {status.label}
                            </span>
                          </div>

                          <h2 className="mt-3 break-words text-base font-bold text-gray-900 sm:text-lg">
                            {getAttemptTitle(attempt)}
                          </h2>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock3 size={15} />
                              {attempt.durationMinutes
                                ? `${attempt.durationMinutes} phút`
                                : 'Thời lượng —'}
                            </span>

                            <span>{formatAttemptDate(attempt)}</span>
                          </div>
                        </div>

                        {/* Điểm và nút xem kết quả */}
                        <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 sm:shrink-0 sm:justify-end sm:border-0 sm:pt-0">
                          <div className="sm:text-right">
                            <p className="text-xs text-gray-500">
                              {score.label}
                            </p>

                            <p className="mt-1 text-xl font-bold text-[#062962]">
                              {score.value}
                            </p>
                          </div>

                          <Link
                            to={`${
                              isInProgress ? '/exam' : '/result'
                            }/${attempt.attemptId}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-[#062962] transition-colors hover:border-[#062962] hover:bg-blue-50"
                          >
                            {isInProgress ? 'Tiếp tục' : 'Xem kết quả'}
                            <ArrowRight size={15} />
                          </Link>
                        </div>

                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Nút tải lại */}
            {!isLoading && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setRefreshKey((key) => key + 1)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-[#062962] transition-colors hover:bg-blue-50"
                >
                  Làm mới lịch sử
                </button>
              </div>
            )}

            {/* Chưa có dữ liệu */}
            {!isLoading && !isShowingSampleData && attempts.length === 0 && (
              <div className="px-5 py-10 text-center">
                <BookOpen size={32} className="mx-auto text-gray-300" />

                <h3 className="mt-4 text-lg font-semibold text-gray-800">
                  Bạn chưa có lịch sử làm bài
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  Bắt đầu luyện tập với một đề thi để kết quả được lưu tại đây.
                </p>

                <Link
                  to="/tests"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#062962] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#083884]"
                >
                  Khám phá đề thi
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}

          </section>
        </div>
      </div>
    </div>
  );
}
