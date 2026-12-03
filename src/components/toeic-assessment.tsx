"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Mic, Pause, Volume2 } from "lucide-react";
import {
  toeicListeningReadingTest,
  toeicSpeakingTasks,
  toeicWritingTasks,
  type ToeicTestQuestion,
} from "@/lib/toeic-assessment";
import type { Course } from "@/lib/learning-data";

type ToeicAssessmentTask = {
  id: string;
  part: number;
  prompt: string;
  instructions?: string;
};

type ToeicAssessmentProps = {
  skillCount: "2" | "4";
  onSkillCountChange: (skillCount: "2" | "4") => void;
  onCourseChange: (course: Course) => void;
};

type TestItem =
  | { kind: "question"; item: ToeicTestQuestion }
  | { kind: "speaking" | "writing"; item: ToeicAssessmentTask };

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

type SpeechResultEvent = Event & {
  results: ArrayLike<{ 0: { transcript: string } }>;
};

const listeningReadingDuration = 120 * 60;
const speakingWritingDuration = 80 * 60;

function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export function ToeicAssessment({
  skillCount,
  onSkillCountChange,
  onCourseChange,
}: ToeicAssessmentProps) {
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [testSkillCount, setTestSkillCount] = useState<"2" | "4">(skillCount);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(
    listeningReadingDuration + (skillCount === "4" ? speakingWritingDuration : 0),
  );
  const secondsRemainingRef = useRef(secondsRemaining);
  const [audioStatus, setAudioStatus] = useState("");
  const [speechStatus, setSpeechStatus] = useState("");
  const [activeSpeechTask, setActiveSpeechTask] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const activeSkillCount = started ? testSkillCount : skillCount;

  const items = useMemo<TestItem[]>(() => [
    ...toeicListeningReadingTest.map((item) => ({ kind: "question" as const, item })),
    ...(activeSkillCount === "4"
      ? [
          ...toeicSpeakingTasks.map((item) => ({ kind: "speaking" as const, item })),
          ...toeicWritingTasks.map((item) => ({ kind: "writing" as const, item })),
        ]
      : []),
  ], [activeSkillCount]);

  const currentItem = items[currentIndex];
  const rawScore = toeicListeningReadingTest.reduce(
    (score, question) => score + Number(answers[question.id] === question.answer),
    0,
  );
  const rawScorePercent = Math.round((rawScore / toeicListeningReadingTest.length) * 100);
  const completedAnswers = items.filter((item) => Boolean(answers[item.item.id]?.trim())).length;

  useEffect(() => {
    if (!started || submitted) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(secondsRemainingRef.current - 1, 0);
      secondsRemainingRef.current = remaining;
      setSecondsRemaining(remaining);
      if (remaining === 0) setSubmitted(true);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, submitted]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const startTest = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setTestSkillCount(skillCount);
    const duration =
      listeningReadingDuration + (skillCount === "4" ? speakingWritingDuration : 0);
    secondsRemainingRef.current = duration;
    setSecondsRemaining(duration);
    setStarted(true);
  };

  const playAudio = (script: string | undefined) => {
    setAudioStatus("");
    if (!script) return;
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setAudioStatus("Trình duyệt này chưa hỗ trợ phát giọng đọc.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.onerror = () => setAudioStatus("Không phát được âm thanh trên trình duyệt này.");
    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeechInput = (taskId: string) => {
    if (activeSpeechTask === taskId) {
      recognitionRef.current?.stop();
      setActiveSpeechTask(null);
      return;
    }

    const browserWindow = window as SpeechWindow;
    const Recognition =
      browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeechStatus("Trình duyệt chưa hỗ trợ nhận diện giọng nói; bạn có thể nhập câu trả lời.");
      return;
    }

    recognitionRef.current?.stop();
    setSpeechStatus("Đang nghe câu trả lời bằng tiếng Anh...");
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const resultEvent = event as SpeechResultEvent;
      const transcript = Array.from(resultEvent.results)
        .map((result) => result[0].transcript)
        .join(" ")
        .trim();
      setAnswers((current) => ({ ...current, [taskId]: transcript }));
    };
    recognition.onerror = () => {
      setSpeechStatus("Không nhận được giọng nói. Hãy kiểm tra quyền microphone hoặc nhập câu trả lời.");
      setActiveSpeechTask(null);
    };
    recognition.onend = () => setActiveSpeechTask(null);
    recognitionRef.current = recognition;
    setActiveSpeechTask(taskId);
    recognition.start();
  };

  if (!started) {
    return (
      <>
        <div className="section-heading">
          <div>
            <h1>Bài đánh giá đầu vào TOEIC</h1>
            <p>Chọn hình thức phù hợp với mục tiêu học của bạn.</p>
          </div>
        </div>
        <section className="panel">
          <div className="course-switch" aria-label="Chọn bài đánh giá">
            {(["IELTS", "TOEIC"] as Course[]).map((course) => (
              <button
                aria-pressed={course === "TOEIC"}
                className={course === "TOEIC" ? "selected" : ""}
                key={course}
                onClick={() => onCourseChange(course)}
                type="button"
              >
                {course}
              </button>
            ))}
          </div>
          <div className="course-switch" aria-label="Chọn số kỹ năng TOEIC">
            {(["2", "4"] as const).map((count) => (
              <button
                aria-pressed={skillCount === count}
                className={skillCount === count ? "selected" : ""}
                key={count}
                onClick={() => onSkillCountChange(count)}
                type="button"
              >
                TOEIC {count} kỹ năng
              </button>
            ))}
          </div>
          <div className="notice" style={{ marginTop: 16 }}>
            <Info size={15} />
            <span>
              {skillCount === "2"
                ? "Listening & Reading · 200 câu · 120 phút."
                : "Listening & Reading (200 câu, 120 phút) cùng Speaking (11 nhiệm vụ) và Writing (8 nhiệm vụ), tổng 200 phút."}
              {" "}Đây là đề mô phỏng do LingoPath biên soạn, không phải đề ETS và không quy đổi thành điểm thi chính thức.
            </span>
          </div>
          <div className="notice" style={{ marginTop: 12 }}>
            <Info size={15} />
            <span>
              Phần nghe được đọc bằng giọng tổng hợp của trình duyệt. Speaking/Writing không được chấm tự động;
              bạn có thể nhập câu trả lời để tự xem lại. Các câu hỏi dựa trên hình ảnh dùng mô tả cảnh bằng chữ.
            </span>
          </div>
          <button className="button-primary" onClick={startTest} style={{ marginTop: 16 }} type="button">
            Bắt đầu bài đánh giá <ArrowRight size={14} />
          </button>
        </section>
      </>
    );
  }

  if (submitted) {
    return (
      <>
        <div className="section-heading">
          <div>
            <h1>Kết quả bài đánh giá TOEIC</h1>
            <p>Đây là kết quả luyện tập nội bộ, không phải điểm TOEIC quy đổi.</p>
          </div>
        </div>
        <section className="panel assessment-result">
          <strong>
            Listening & Reading: {rawScore}/{toeicListeningReadingTest.length} câu đúng ({rawScorePercent}%)
          </strong>
          <span>
            Đã trả lời {completedAnswers}/{items.length} mục. Dựa trên kết quả này, hãy chọn phần cần ôn tập tiếp theo.
          </span>
          <span>
            {rawScorePercent < 50
              ? "Gợi ý: củng cố từ vựng và ngữ pháp nền tảng trước khi luyện đề."
              : rawScorePercent < 80
                ? "Gợi ý: tiếp tục luyện các dạng câu hỏi theo từng Part và xem lại câu sai."
                : "Gợi ý: bạn có nền tảng khá vững; hãy luyện đề theo thời gian và phân tích lỗi."}
          </span>
          {activeSkillCount === "4" && (
            <span>
              Speaking và Writing đã lưu để tự xem lại; các câu trả lời mở chưa được chấm tự động.
            </span>
          )}
          <button className="button-primary" onClick={startTest} style={{ marginTop: 12 }} type="button">
            Làm lại bài đánh giá
          </button>
          <button
            className="button-light"
            onClick={() => {
              setStarted(false);
              setSubmitted(false);
            }}
            type="button"
          >
            Đổi số kỹ năng
          </button>
        </section>
      </>
    );
  }

  if (!currentItem) return null;

  const itemNumber = currentIndex + 1;
  const answer = answers[currentItem.item.id] ?? "";
  const taskNumber =
    currentItem.kind === "speaking"
      ? currentIndex - toeicListeningReadingTest.length + 1
      : currentItem.kind === "writing"
        ? currentIndex - toeicListeningReadingTest.length - toeicSpeakingTasks.length + 1
        : 0;
  const sectionName =
    currentItem.kind === "question"
      ? `Part ${currentItem.item.part} · ${currentItem.item.skill}`
      : currentItem.kind === "speaking"
        ? `Speaking · Task ${taskNumber} · Part ${currentItem.item.part}`
        : `Writing · Task ${taskNumber} · Part ${currentItem.item.part}`;

  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Bài đánh giá TOEIC · {activeSkillCount} kỹ năng</h1>
          <p>{sectionName} · Câu {itemNumber}/{items.length}</p>
        </div>
        <span className="tag" aria-live="polite">Còn {formatTime(secondsRemaining)}</span>
      </div>
      <section className="panel lesson-quiz">
        <div className="inline-row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
          <span className="tag">Đã trả lời {completedAnswers}/{items.length}</span>
          <button className="button-light" onClick={() => setSubmitted(true)} type="button">
            Nộp bài
          </button>
        </div>
        <div className="question-card">
          <strong className="question-prompt">{currentItem.item.prompt}</strong>
          {currentItem.kind === "question" && currentItem.item.stimulus && (
            <div className="notice" style={{ marginTop: 12 }}>{currentItem.item.stimulus}</div>
          )}
          {currentItem.kind === "question" && currentItem.item.audioScript && (
            <div className="inline-row" style={{ marginTop: 12 }}>
              <button
                className="button-light"
                onClick={() => playAudio(currentItem.item.audioScript)}
                type="button"
              >
                <Volume2 size={15} /> Nghe đoạn thoại
              </button>
              {audioStatus && <span role="status">{audioStatus}</span>}
            </div>
          )}
          {currentItem.kind === "question" && currentItem.item.options.length > 0 ? (
            <div className="answer-list" style={{ marginTop: 16 }}>
              {currentItem.item.options.map((option) => (
                <button
                  aria-pressed={answer === option}
                  className={`answer-option${answer === option ? " selected" : ""}`}
                  key={option}
                  onClick={() => setAnswers((current) => ({ ...current, [currentItem.item.id]: option }))}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <>
              {currentItem.kind === "speaking" && (
                <button
                  aria-pressed={activeSpeechTask === currentItem.item.id}
                  className="button-light"
                  onClick={() => toggleSpeechInput(currentItem.item.id)}
                  style={{ marginTop: 14 }}
                  type="button"
                >
                  {activeSpeechTask === currentItem.item.id ? <Pause size={15} /> : <Mic size={15} />}
                  {activeSpeechTask === currentItem.item.id ? "Dừng ghi nhận" : "Trả lời bằng giọng nói"}
                </button>
              )}
              {speechStatus && currentItem.kind === "speaking" && (
                <p className="eyebrow" role="status">{speechStatus}</p>
              )}
              <textarea
                aria-label={`Câu trả lời ${itemNumber}`}
                autoComplete="off"
                onChange={(event) =>
                  setAnswers((current) => ({ ...current, [currentItem.item.id]: event.target.value }))
                }
                placeholder={
                  currentItem.kind === "speaking"
                    ? "Nói bằng microphone hoặc nhập câu trả lời..."
                    : "Viết câu trả lời bằng tiếng Anh..."
                }
                rows={currentItem.kind === "writing" && currentItem.item.part === 8 ? 8 : 4}
                style={{ width: "100%", marginTop: 16, padding: 12, border: "1px solid var(--line)", borderRadius: 10, resize: "vertical" }}
                value={answer}
              />
            </>
          )}
          {currentItem.kind !== "question" && currentItem.item.instructions && (
            <p className="eyebrow" style={{ marginTop: 10 }}>{currentItem.item.instructions}</p>
          )}
        </div>
        <div className="lesson-actions">
          <button
            className="button-light"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
            type="button"
          >
            <ArrowLeft size={14} /> Trước
          </button>
          {currentIndex < items.length - 1 ? (
            <button
              className="button-primary"
              onClick={() => setCurrentIndex((index) => Math.min(index + 1, items.length - 1))}
              type="button"
            >
              Tiếp theo <ArrowRight size={14} />
            </button>
          ) : (
            <button className="button-primary" onClick={() => setSubmitted(true)} type="button">
              Hoàn tất <CheckCircle2 size={15} />
            </button>
          )}
        </div>
      </section>
    </>
  );
}
