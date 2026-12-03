"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Flame,
  Headphones,
  Home,
  Info,
  Lightbulb,
  LockKeyhole,
  Mic,
  Pause,
  PenLine,
  Play,
  Send,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  BookText,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  getPlacementFeedback,
  ieltsWords,
  lessons,
  placementTests,
  recommendedLessons,
  roadmap,
  skillLabels,
  skillLessonCounts,
  toeicRoadmap,
  toeicWords,
  type Course,
  type ExerciseQuestion,
  type LearningWord,
  type Skill,
} from "@/lib/learning-data";
import { createClient as createSupabaseClient } from "@/lib/supabase/browser";
import { VocabularyGames } from "@/components/vocabulary-games";

const ToeicAssessment = dynamic(
  () => import("@/components/toeic-assessment").then((module) => module.ToeicAssessment),
  { loading: () => <div className="panel" role="status">Đang tải bài đánh giá TOEIC...</div> },
);

type PageId =
  | "overview"
  | "roadmap"
  | "speaking"
  | "vocabulary"
  | "practice"
  | "lesson"
  | "assessment";
type MessageRole = "assistant" | "user";
type ChatMessage = { role: MessageRole; content: string; error?: boolean };

type SpeechResultItem = { transcript: string };
type SpeechResult = { isFinal: boolean; 0: SpeechResultItem };
type SpeechRecognitionResultEvent = Event & { results: ArrayLike<SpeechResult> };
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

function normalizeVocabularyAnswer(answer: string) {
  return answer
    .trim()
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[.,!?;:]/g, "")
    .replace(/\s+/g, " ");
}

const navigation: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: "overview", label: "Tổng quan", icon: Home },
  { id: "roadmap", label: "Lộ trình", icon: Target },
  { id: "speaking", label: "AI Speaking", icon: AudioLines },
  { id: "vocabulary", label: "Từ vựng", icon: BookOpen },
  { id: "practice", label: "Luyện kỹ năng", icon: Brain },
];

const skillIcons: Record<Skill, typeof Headphones> = {
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Speaking: AudioLines,
};

const recommendedLessonSkills: Record<Course, Skill[]> = {
  IELTS: ["Speaking", "Listening", "Reading"],
  TOEIC: ["Listening", "Reading", "Reading"],
};

export function LearningApp() {
  const [page, setPage] = useState<PageId>("overview");
  const [course, setCourse] = useState<Course>("IELTS");
  const [toeicSkillCount, setToeicSkillCount] = useState<"2" | "4">("2");
  const [completedLessons, setCompletedLessons] = useState(0);
  const [activeSkill, setActiveSkill] = useState<Skill>("Listening");
  const [lessonAnswers, setLessonAnswers] = useState<Record<number, string>>({});
  const [lessonSubmitted, setLessonSubmitted] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<number, string>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
  const [lessonAudioStatus, setLessonAudioStatus] = useState("");
  const [currentWord, setCurrentWord] = useState(0);
  const [vocabularyAnswer, setVocabularyAnswer] = useState("");
  const [vocabularyResult, setVocabularyResult] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I’m your speaking coach. Let’s practise naturally. What do you usually enjoy doing in your free time?",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [chatStatus, setChatStatus] = useState("");
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean | null>(
    null,
  );
  const [profileReady, setProfileReady] = useState<boolean | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const words = course === "IELTS" ? ieltsWords : toeicWords;
  const word = words[currentWord % words.length];
  const activeLesson = lessons[course][activeSkill];
  const assessmentQuestions = placementTests[course];
  const assessmentScore = assessmentQuestions.reduce(
    (score, question, index) => score + Number(assessmentAnswers[index] === question.answer),
    0,
  );
  const progressPercent = Math.min(100, Math.round((completedLessons / 12) * 100));
  const activeSkills =
    course === "TOEIC" && toeicSkillCount === "2"
      ? skillLabels.filter(({ name }) => name === "Listening" || name === "Reading")
      : skillLabels;

  useEffect(() => {
    let active = true;
    const savedLessons = Number(window.localStorage.getItem("lingopath-completed-lessons"));
    if (Number.isInteger(savedLessons) && savedLessons >= 0) {
      setCompletedLessons(savedLessons);
    }

    fetch("/api/health")
      .then(async (response) => {
        if (!response.ok) throw new Error("Không thể kiểm tra cấu hình dịch vụ.");
        return (await response.json()) as {
          aiConfigured: boolean;
          supabaseConfigured: boolean;
        };
      })
      .then(async (status) => {
        if (!active) return;
        setAiConfigured(status.aiConfigured);
        setSupabaseConfigured(status.supabaseConfigured);
        if (!status.supabaseConfigured) return;

        const supabase = createSupabaseClient();
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session) {
          const { error: signInError } = await supabase.auth.signInAnonymously();
          if (signInError) {
            if (active) {
              setProfileReady(false);
              setChatStatus(
                "Không tạo được hồ sơ học tự động. Hãy bật Anonymous Sign-Ins trong Supabase.",
              );
            }
            return;
          }
        }
        if (!active) return;
        setProfileReady(true);

        const progressResponse = await fetch("/api/progress");
        if (progressResponse.status === 401) {
          setProfileReady(false);
          setChatStatus("Phiên học chưa sẵn sàng. Hãy tải lại trang để thử lại.");
          return;
        }
        if (!progressResponse.ok) {
          throw new Error("Không tải được tiến độ đã đồng bộ.");
        }
        const payload = (await progressResponse.json()) as {
          progress: { completed_lessons: number } | null;
        };
        if (payload.progress) {
          setCompletedLessons(payload.progress.completed_lessons);
          window.localStorage.setItem(
            "lingopath-completed-lessons",
            String(payload.progress.completed_lessons),
          );
        }
      })
      .catch((error: unknown) => {
        console.error("Unable to initialize learner profile", error);
        if (!active) return;
        setProfileReady(false);
        setChatStatus("Không khởi tạo được hồ sơ học; tiến độ vẫn lưu trên thiết bị.");
      });

    return () => {
      active = false;
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  const pageTitle = useMemo(
    () => {
      if (page === "lesson") return activeLesson.title;
      if (page === "assessment") return "Bài kiểm tra đầu vào";
      return navigation.find((item) => item.id === page)?.label ?? "Tổng quan";
    },
    [activeLesson.title, page],
  );

  const openLesson = (skill: Skill) => {
    setActiveSkill(skill);
    setLessonAnswers({});
    setLessonSubmitted(false);
    setLessonCompleted(false);
    setPage("lesson");
  };

  const openAssessment = () => {
    setAssessmentAnswers({});
    setAssessmentSubmitted(false);
    setPage("assessment");
  };

  const completeLesson = () => {
    if (lessonCompleted) return;
    const updated = completedLessons + 1;
    setCompletedLessons(updated);
    setLessonCompleted(true);
    window.localStorage.setItem("lingopath-completed-lessons", String(updated));
    if (profileReady) {
      fetch("/api/progress", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedLessons: updated, course }),
      })
        .then((response) => {
          if (!response.ok) setChatStatus("Chưa đồng bộ được tiến độ; bản trên thiết bị đã được lưu.");
        })
        .catch(() => {
          setChatStatus("Không kết nối được backend; tiến độ vẫn lưu trên thiết bị này.");
        });
    }
  };

  const sendMessage = async (text: string) => {
    const message = text.trim();
    if (!message || isSending) return;

    const nextMessages = [...messages, { role: "user" as const, content: message }];
    setMessages(nextMessages);
    setDraft("");
    setIsSending(true);
    setChatStatus("");

    try {
      const response = await fetch("/api/speaking/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course,
          history: nextMessages.slice(-10).map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });
      const payload = (await response.json()) as {
        reply?: string;
        error?: string;
      };
      if (!response.ok) {
        setMessages((current) => [
          ...current,
          {
            role: "assistant",
            content: payload.error ?? "Không gửi được câu trả lời. Vui lòng thử lại.",
            error: true,
          },
        ]);
        if (response.status === 401) {
          setChatStatus("Phiên học tự động chưa sẵn sàng. Hãy tải lại trang để thử lại.");
        }
        return;
      }
      if (!payload.reply) {
        throw new Error("AI trả về nội dung trống.");
      }
      setMessages((current) => [...current, { role: "assistant", content: payload.reply! }]);
      speakReply(payload.reply);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Không kết nối được AI coach. Vui lòng thử lại.",
          error: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const speakReply = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setChatStatus("Trình duyệt này chưa hỗ trợ đọc câu trả lời.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.92;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const browserWindow = window as SpeechWindow;
    const Recognition =
      browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setChatStatus(
        "Trình duyệt chưa hỗ trợ nhận diện giọng nói. Bạn có thể nhập câu trả lời bằng bàn phím.",
      );
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const resultEvent = event as SpeechRecognitionResultEvent;
      let transcript = "";
      for (let index = 0; index < resultEvent.results.length; index += 1) {
        transcript += `${resultEvent.results[index][0].transcript} `;
      }
      setDraft(transcript.trim());
    };
    recognition.onerror = () => {
      setIsListening(false);
      setChatStatus("Không nhận được giọng nói. Hãy kiểm tra quyền microphone.");
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setChatStatus("Đang nghe — hãy nói bằng tiếng Anh.");
    setIsListening(true);
    recognition.start();
  };

  const handleComposerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(draft);
  };

  const chooseCourse = (nextCourse: Course) => {
    setCourse(nextCourse);
    setCurrentWord(0);
    setVocabularyAnswer("");
    setVocabularyResult(null);
    setAssessmentAnswers({});
    setAssessmentSubmitted(false);
  };

  const openVocabularyReview = () => {
    setVocabularyAnswer("");
    setVocabularyResult(null);
    setPage("vocabulary");
  };

  const checkVocabularyAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const answer = normalizeVocabularyAnswer(vocabularyAnswer);
    if (!answer) return;

    const acceptedAnswers = [
      word.meaning,
      ...word.meaning.split(/[;,]/),
    ].map(normalizeVocabularyAnswer);
    setVocabularyResult(acceptedAnswers.includes(answer));
  };

  const nextWord = () => {
    setCurrentWord((index) => (index + 1) % words.length);
    setVocabularyAnswer("");
    setVocabularyResult(null);
  };

  const playLessonAudio = () => {
    if (!activeLesson.audioScript) return;
    if (!("speechSynthesis" in window)) {
      setLessonAudioStatus("Trình duyệt này chưa hỗ trợ phát giọng đọc.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activeLesson.audioScript);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
    setLessonAudioStatus("Đang phát đoạn nghe mẫu bằng giọng đọc của trình duyệt.");
  };

  const renderDashboard = () => (
    <>
      <div className="section-heading">
        <div>
          <h1>Chào Thanh Bình 👋</h1>
          <p>Mỗi ngày một chút, tiến bộ thật xa.</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <div className="course-switch" aria-label="Chọn lộ trình học">
            {(["IELTS", "TOEIC"] as Course[]).map((item) => (
              <button
                aria-pressed={course === item}
                className={course === item ? "selected" : ""}
                key={item}
                onClick={() => chooseCourse(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
          {course === "TOEIC" && (
            <div className="course-switch" aria-label="Chọn số kỹ năng TOEIC">
              {(["2", "4"] as const).map((count) => (
                <button
                  aria-pressed={toeicSkillCount === count}
                  className={toeicSkillCount === count ? "selected" : ""}
                  key={count}
                  onClick={() => setToeicSkillCount(count)}
                  type="button"
                >
                  {count} kỹ năng
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="hero-grid">
        <section className="hero-card">
          <div className="hero-content">
            <span className="hero-kicker">
              <Sparkles size={13} /> LỘ TRÌNH HÔM NAY
            </span>
            <h2>{course === "IELTS" ? "Chinh phục IELTS" : "Tăng tốc TOEIC"}</h2>
            <p>
              {course === "IELTS"
                ? "Luyện đủ bốn kỹ năng theo từng chặng, từ nền tảng đến mục tiêu band 9.0."
                : "Lộ trình linh hoạt cho TOEIC Listening & Reading hoặc đủ bốn kỹ năng."}
            </p>
            <div className="hero-actions">
              <button
                className="button-primary"
                onClick={() => setPage("practice")}
                type="button"
              >
                <Play size={15} fill="currentColor" /> Bắt đầu bài học
              </button>
              <button
                className="button-light"
                onClick={() => setPage("roadmap")}
                type="button"
              >
                Xem lộ trình <ArrowRight size={14} />
              </button>
              <button className="button-light" onClick={openAssessment} type="button">
                Làm bài test đầu vào <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </section>

        <section className="goal-card" aria-label="Tiến độ mục tiêu tuần">
          <div>
            <div className="goal-top">
              <span>MỤC TIÊU TUẦN</span>
              <Target size={17} />
            </div>
            <div className="goal-number">
              {completedLessons} <span>/ 12 bài học</span>
            </div>
            <p>Bạn đang đi đúng hướng — hãy giữ nhịp nhé.</p>
          </div>
          <div>
            <div
              aria-label={`Hoàn thành ${progressPercent}%`}
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="inline-row" style={{ justifyContent: "space-between", marginTop: 8 }}>
              <span className="eyebrow">Tiến độ tuần này</span>
              <strong style={{ color: "#6758e8", fontSize: 11 }}>{progressPercent}%</strong>
            </div>
          </div>
        </section>
      </div>

      <div className="stat-grid">
      <StatCard icon={<Flame size={19} />} value="0 ngày" label="Chuỗi học liên tiếp" tone="orange" />
      <StatCard icon={<Clock3 size={19} />} value="0 phút" label="Thời gian tuần này" tone="blue" />
      <StatCard icon={<BookOpen size={19} />} value="0 từ" label="Từ vựng đã ôn" tone="purple" />
      <StatCard icon={<Target size={19} />} value="Chưa đo" label="Mốc đầu vào" tone="green" />
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="card-heading">
            <h3>Bài học tiếp theo</h3>
            <button className="text-link" onClick={() => setPage("practice")} type="button">
              Tất cả bài học <ChevronRight size={14} />
            </button>
          </div>
          {recommendedLessons[course].map((lesson, index) => (
            <button
              className="lesson-row lesson-row-button"
              key={lesson}
              onClick={() => openLesson(recommendedLessonSkills[course][index])}
              type="button"
            >
              <div className="lesson-index">{String(index + 1).padStart(2, "0")}</div>
              <div className="lesson-copy">
                <strong>{lesson}</strong>
                <span>{index === 0 ? "Được gợi ý cho mục tiêu hôm nay" : "Bài luyện theo lộ trình"}</span>
              </div>
              <span className="tag"><Clock3 size={12} /> {8 + index * 4} phút</span>
            </button>
          ))}
        </section>

        <section className="panel">
          <div className="card-heading">
            <h3>
              {course === "IELTS"
                ? "Luyện đủ bốn kỹ năng"
                : `Luyện TOEIC ${toeicSkillCount} kỹ năng`}
            </h3>
            <span className="tag">{course} · {course === "IELTS" ? "4 kỹ năng" : `${toeicSkillCount} kỹ năng`}</span>
          </div>
          <div className="skill-grid">
            {activeSkills.map(({ name, detail }) => {
              const Icon = skillIcons[name];
              return (
                <button
                  className="skill-card"
                  key={name}
                  onClick={() => name === "Speaking" ? setPage("speaking") : openLesson(name)}
                  type="button"
                >
                  <Icon className="skill-icon" size={18} />
                  <strong>{name}</strong>
                  <span>{detail}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="card-heading">
            <h3>Từ vựng hôm nay</h3>
            <button className="text-link" onClick={openVocabularyReview} type="button">
              Ôn tập <ChevronRight size={14} />
            </button>
          </div>
          <WordCard
            word={words[currentWord % words.length]}
          />
          <div className="notice" style={{ marginTop: 12 }}>
            <Info size={15} />
            <span>
              Từ vựng và ví dụ do ứng dụng biên soạn để luyện tập; đây không phải tài liệu
              chính thức hay được Cambridge xác nhận.
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="card-heading">
            <h3>Lộ trình của bạn</h3>
            <button className="text-link" onClick={() => setPage("roadmap")} type="button">
              Xem chi tiết <ChevronRight size={14} />
            </button>
          </div>
          <div className="roadmap-item current">
            <div className="roadmap-dot"><Play size={13} fill="currentColor" /></div>
            <div className="roadmap-copy">
              <strong>Nền tảng tiếng Anh</strong>
              <span>Mất gốc → A1 · Chặng hiện tại</span>
            </div>
            <span className="roadmap-score">Đang học</span>
          </div>
          <div className="roadmap-item">
            <div className="roadmap-dot"><LockKeyhole size={14} /></div>
            <div className="roadmap-copy">
              <strong>{course === "IELTS" ? "Xây nền vững" : "TOEIC nền tảng"}</strong>
              <span>A1 → A2 · Tiếp theo</span>
            </div>
            <span className="roadmap-score">A1–A2</span>
          </div>
        </section>
      </div>
    </>
  );

  const renderRoadmap = () => (
    <>
      <div className="section-heading">
        <div>
          <h1>Lộ trình cá nhân</h1>
          <p>Từng chặng rõ ràng, có thể điều chỉnh theo thời gian và mục tiêu.</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <div className="course-switch" aria-label="Chọn lộ trình học">
            {(["IELTS", "TOEIC"] as Course[]).map((item) => (
              <button
                aria-pressed={course === item}
                className={course === item ? "selected" : ""}
                key={item}
                onClick={() => chooseCourse(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
          {course === "TOEIC" && (
            <div className="course-switch" aria-label="Chọn số kỹ năng TOEIC">
              {(["2", "4"] as const).map((count) => (
                <button
                  aria-pressed={toeicSkillCount === count}
                  className={toeicSkillCount === count ? "selected" : ""}
                  key={count}
                  onClick={() => setToeicSkillCount(count)}
                  type="button"
                >
                  {count} kỹ năng
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <section className="panel">
        <div className="card-heading">
          <div>
            <h3>{course === "IELTS" ? "Từ mất gốc đến IELTS 9.0" : "Lộ trình TOEIC 2 hoặc 4 kỹ năng"}</h3>
            <p className="eyebrow" style={{ marginTop: 7 }}>
              {course === "IELTS"
                ? "Chặng điểm số chỉ mang tính định hướng; cần đánh giá đầu vào để cá nhân hóa."
                : "Chọn Listening & Reading hoặc mở rộng thêm Speaking & Writing."}
            </p>
          </div>
          <span className="tag"><Sparkles size={12} /> 6 chặng</span>
        </div>
        <div className="roadmap-list">
          {(course === "IELTS" ? roadmap : toeicRoadmap).map((stage, index) => (
            <div
              className={`roadmap-item ${index === 0 ? "complete" : index === 1 ? "current" : ""}`}
              key={stage.title}
            >
              <div className="roadmap-dot">
                {index === 0 ? <Check size={15} /> : index === 1 ? <Play size={13} fill="currentColor" /> : <LockKeyhole size={14} />}
              </div>
              <div className="roadmap-copy">
                <strong>{stage.title}</strong>
                <span>{stage.level} · {stage.description}</span>
              </div>
              <span className="roadmap-score">{stage.score}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="content-grid">
        <section className="panel">
          <h3>
            {course === "IELTS"
              ? "IELTS đủ bốn kỹ năng"
              : `TOEIC ${toeicSkillCount} kỹ năng`}
          </h3>
          <div className="skill-grid" style={{ marginTop: 15 }}>
            {activeSkills.map(({ name, detail }) => {
              const Icon = skillIcons[name];
              return (
                <div className="skill-card" key={name}>
                  <Icon className="skill-icon" size={18} />
                  <strong>{name}</strong>
                  <span>{detail}</span>
                </div>
              );
            })}
          </div>
        </section>
        <section className="panel">
          <div className="inline-row" style={{ gap: 10 }}>
            <Lightbulb size={18} color="#e09a39" />
            <h3>Cá nhân hóa lộ trình</h3>
          </div>
          <p className="eyebrow" style={{ lineHeight: 1.65, marginTop: 12 }}>
            Bài kiểm tra đầu vào, lịch học và mục tiêu điểm sẽ giúp hệ thống điều chỉnh
            độ khó. Điểm band/điểm TOEIC hiện chưa phải kết quả đánh giá chính thức.
          </p>
          <button className="button-primary" onClick={openAssessment} type="button" style={{ marginTop: 7 }}>
            Làm bài đánh giá đầu vào <ArrowRight size={14} />
          </button>
        </section>
      </div>
    </>
  );

  const renderVocabulary = () => (
    <>
      <div className="section-heading">
        <div>
          <h1>Từ vựng theo ngữ cảnh</h1>
          <p>Tự nhập nghĩa để ôn tập, nghe phát âm và xem đáp án sau khi kiểm tra.</p>
        </div>
        <span className="tag"><BookText size={13} /> {course} · {word.level}</span>
      </div>
      <VocabularyGames course={course} key={course} words={words} />
      <section className="panel">
        <div className="card-heading">
          <h3>Thẻ từ vựng · {currentWord + 1}/{words.length}</h3>
          <span className="tag">Ôn tập ngắn</span>
        </div>
        <WordCard word={word} large showMeaning={false} />
        <div className="card-heading" style={{ marginTop: 24 }}>
          <h3>Tự viết nghĩa của từ</h3>
          <span className="tag">Nhập nghĩa tiếng Việt</span>
        </div>
        {vocabularyResult === null ? (
          <form className="vocabulary-answer-form" onSubmit={checkVocabularyAnswer}>
            <label className="eyebrow" htmlFor="vocabulary-answer">Nghĩa tiếng Việt</label>
            <div className="vocabulary-answer-row">
              <input
                autoComplete="off"
                className="vocabulary-answer-input"
                id="vocabulary-answer"
                onChange={(event) => setVocabularyAnswer(event.target.value)}
                placeholder="Tự nhập nghĩa của từ..."
                required
                value={vocabularyAnswer}
              />
              <button className="button-primary" type="submit">
                Kiểm tra <CheckCircle2 size={15} />
              </button>
            </div>
          </form>
        ) : (
          <>
            <div
              aria-live="polite"
              className={`assessment-result${vocabularyResult ? " success" : ""}`}
            >
              <strong>{vocabularyResult ? "Chính xác!" : "Chưa chính xác."}</strong>
              <span>Nghĩa: {word.meaning}</span>
            </div>
            <div className="inline-row" style={{ justifyContent: "flex-end", gap: 12, marginTop: 18 }}>
              <button className="button-primary" onClick={nextWord} type="button">
                Từ tiếp theo <ArrowRight size={14} />
              </button>
            </div>
          </>
        )}
      </section>
      <p className="page-footer">
        Các mục từ, nghĩa và ví dụ do ứng dụng biên soạn; đây không phải tài liệu chính thức hay được
        Cambridge xác nhận.
      </p>
    </>
  );

  const renderPractice = () => (
    <>
      <div className="section-heading">
        <div>
          <h1>Góc luyện tập</h1>
          <p>Chọn kỹ năng và dạng bài phù hợp với mục tiêu hôm nay.</p>
        </div>
        <div className="inline-row" style={{ flexWrap: "wrap", gap: 9 }}>
          <span className="tag">{course} · {course === "TOEIC" ? `${toeicSkillCount} kỹ năng` : "4 kỹ năng"}</span>
          <button className="button-light" onClick={openAssessment} type="button">
            Bài test đầu vào <ArrowRight size={14} />
          </button>
        </div>
      </div>
      <div className="content-grid">
        {activeSkills.map(({ name, detail }) => {
          const Icon = skillIcons[name];
          return (
            <section className="panel" key={name}>
              <div className="inline-row" style={{ gap: 11 }}>
                <div className="stat-icon purple"><Icon size={19} /></div>
                <div>
                  <h3>{name}</h3>
                  <span className="eyebrow">{detail}</span>
                </div>
              </div>
              <div className="lesson-row" style={{ marginTop: 8 }}>
                <div className="lesson-copy">
                  <strong>{course === "IELTS" ? `${name} theo format IELTS` : `${name} theo format TOEIC`}</strong>
                  <span>{skillLessonCounts[course][name]} · Bài luyện mẫu</span>
                </div>
                <span className="tag">Mẫu</span>
              </div>
              <button
                className="button-primary"
                onClick={() => openLesson(name)}
                type="button"
              >
                Mở bài học <ArrowRight size={14} />
              </button>
            </section>
          );
        })}
      </div>
      <div className="notice" style={{ marginTop: 16 }}>
        <Info size={15} />
        <span>
          Bài tập hiện là nội dung mẫu do ứng dụng biên soạn, không phải đề thi chính thức IELTS,
          TOEIC hay tài liệu được Cambridge xác nhận.
        </span>
      </div>
    </>
  );

  const renderLesson = () => {
    const correctAnswers = activeLesson.questions.reduce(
      (score, question, index) => score + Number(lessonAnswers[index] === question.answer),
      0,
    );
    const allQuestionsAnswered =
      Object.keys(lessonAnswers).length === activeLesson.questions.length;

    return (
      <>
        <div className="section-heading">
          <div>
            <h1>{activeLesson.title}</h1>
            <p>{course} · {activeLesson.level} · {activeLesson.duration}</p>
          </div>
          <button className="button-light" onClick={() => setPage("practice")} type="button">
            <ArrowRight size={14} /> Tất cả bài học
          </button>
        </div>
        <section className="panel lesson-panel">
          <div className="lesson-objective">
            <Target size={18} />
            <div>
              <strong>Mục tiêu bài học</strong>
              <p>{activeLesson.objective}</p>
            </div>
          </div>
          <h3>Ghi nhớ</h3>
          <p className="lesson-instruction">{activeLesson.content}</p>
          <div className="lesson-example">
            <span>Ví dụ</span>
            <p>{activeLesson.example}</p>
          </div>
          {activeLesson.audioScript && (
            <div className="lesson-audio">
              <button className="button-primary" onClick={playLessonAudio} type="button">
                <Volume2 size={15} /> Nghe đoạn mẫu
              </button>
              <span className="eyebrow">
                Đoạn mẫu được đọc bằng giọng tổng hợp của trình duyệt.
              </span>
              {lessonAudioStatus && <span className="eyebrow">{lessonAudioStatus}</span>}
            </div>
          )}
        </section>
        <section className="panel lesson-quiz">
          <div className="card-heading">
            <div>
              <h3>Thực hành nhanh</h3>
              <p className="eyebrow" style={{ marginTop: 6 }}>
                Chọn đáp án cho tất cả câu hỏi, sau đó kiểm tra kết quả.
              </p>
            </div>
            <span className="tag">{activeLesson.questions.length} câu</span>
          </div>
          {activeLesson.questions.map((question, index) => (
            <QuestionCard
              index={index}
              key={`${activeSkill}-${index}`}
              onSelect={(answer) =>
                setLessonAnswers((current) => ({ ...current, [index]: answer }))
              }
              question={question}
              selected={lessonAnswers[index]}
              submitted={lessonSubmitted}
            />
          ))}
          {lessonSubmitted && (
            <div className={`assessment-result ${correctAnswers === activeLesson.questions.length ? "success" : ""}`}>
              <strong>
                Kết quả: {correctAnswers}/{activeLesson.questions.length} câu đúng
              </strong>
              <span>
                {correctAnswers === activeLesson.questions.length
                  ? "Tuyệt vời! Bạn đã nắm được mục tiêu bài học."
                  : "Xem phần giải thích dưới từng câu rồi thử áp dụng lại."}
              </span>
            </div>
          )}
          <div className="lesson-actions">
            {!lessonSubmitted ? (
              <button
                className="button-primary"
                disabled={!allQuestionsAnswered}
                onClick={() => setLessonSubmitted(true)}
                type="button"
              >
                Kiểm tra đáp án <CheckCircle2 size={15} />
              </button>
            ) : !lessonCompleted ? (
              <button className="button-primary" onClick={completeLesson} type="button">
                Đánh dấu hoàn thành <Check size={15} />
              </button>
            ) : (
              <>
                <div className="notice lesson-complete-notice">
                  <CheckCircle2 size={16} />
                  <span>Bài học đã hoàn thành và tiến độ được lưu trên thiết bị.</span>
                </div>
                {profileReady && (
                  <div className="eyebrow">
                    Tiến độ cũng được đồng bộ tự động.
                  </div>
                )}
              </>
            )}
            {activeSkill === "Speaking" && (
              <button className="button-light" onClick={() => setPage("speaking")} type="button">
                Luyện hội thoại với AI <AudioLines size={15} />
              </button>
            )}
            {lessonCompleted && (
              <button className="button-light" onClick={() => setPage("practice")} type="button">
                Chọn bài khác <ArrowRight size={14} />
              </button>
            )}
          </div>
        </section>
      </>
    );
  };

  const renderAssessment = () => {
    const allQuestionsAnswered = Object.keys(assessmentAnswers).length === assessmentQuestions.length;

    return (
      <>
        <div className="section-heading">
          <div>
            <h1>Bài kiểm tra đầu vào</h1>
            <p>Trả lời {assessmentQuestions.length} câu để nhận gợi ý chặng học phù hợp.</p>
          </div>
          <div className="course-switch" aria-label="Chọn bài đánh giá">
            {(["IELTS", "TOEIC"] as Course[]).map((item) => (
              <button
                aria-pressed={course === item}
                className={course === item ? "selected" : ""}
                key={item}
                onClick={() => chooseCourse(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <section className="panel lesson-quiz">
          <div className="notice assessment-notice">
            <Info size={15} />
            <span>
              Đây là bài kiểm tra ngắn do LingoPath biên soạn để gợi ý nội dung học,
              không phải bài thi chính thức và không dự đoán band IELTS.
            </span>
          </div>
          {assessmentQuestions.map((question, index) => (
            <QuestionCard
              index={index}
              key={`${course}-${index}`}
              onSelect={(answer) =>
                setAssessmentAnswers((current) => ({ ...current, [index]: answer }))
              }
              question={question}
              selected={assessmentAnswers[index]}
              submitted={assessmentSubmitted}
            />
          ))}
          {assessmentSubmitted && (
            <div className="assessment-result">
              <strong>Điểm bài test: {assessmentScore}/{assessmentQuestions.length}</strong>
              <span>{getPlacementFeedback(course, assessmentScore)}</span>
            </div>
          )}
          <div className="lesson-actions">
            {!assessmentSubmitted ? (
              <button
                className="button-primary"
                disabled={!allQuestionsAnswered}
                onClick={() => setAssessmentSubmitted(true)}
                type="button"
              >
                Nộp bài kiểm tra <CheckCircle2 size={15} />
              </button>
            ) : (
              <>
                <button className="button-primary" onClick={() => openLesson("Listening")} type="button">
                  Bắt đầu bài học gợi ý <ArrowRight size={14} />
                </button>
                <button className="button-light" onClick={openAssessment} type="button">
                  Làm lại bài test
                </button>
              </>
            )}
            <button className="button-light" onClick={() => setPage("roadmap")} type="button">
              Xem lộ trình <ArrowRight size={14} />
            </button>
          </div>
        </section>
      </>
    );
  };

  const renderSpeaking = () => (
    <>
      <div className="section-heading">
        <div>
          <h1>AI Speaking Coach</h1>
          <p>Nói hoặc nhập câu trả lời; nhận gợi ý để diễn đạt tự nhiên hơn.</p>
        </div>
        <span className="tag"><AudioLines size={13} /> {course} · Practice</span>
      </div>
      <div className="speaking-layout">
        <section className="panel chat-panel" aria-label="Cuộc hội thoại speaking">
          <div className="chat-toolbar">
            <div className="coach-identity">
              <div className="coach-avatar"><Sparkles size={19} /></div>
              <div>
                <strong>English Coach</strong>
                <span><i className="online-dot" /> Sẵn sàng luyện cùng bạn</span>
              </div>
            </div>
            <button
              aria-label={isSpeaking ? "Dừng phát âm" : "Đọc lại câu trả lời"}
              className="icon-button"
              onClick={() => {
                if (isSpeaking) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                } else {
                  const lastReply = [...messages].reverse().find((item) => item.role === "assistant");
                  if (lastReply) speakReply(lastReply.content);
                }
              }}
              type="button"
            >
              {isSpeaking ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
          </div>
          <div aria-live="polite" className="chat-messages">
            {messages.map((message, index) => (
              <div
                className={`chat-message ${message.role}${message.error ? " error" : ""}`}
                key={`${message.role}-${index}`}
              >
                {message.content}
              </div>
            ))}
            {isSending && <div className="chat-message assistant">I’m thinking…</div>}
            <div ref={messageEndRef} />
          </div>
          <div aria-live="polite" className="chat-status">{chatStatus}</div>
          <form className="chat-composer" onSubmit={handleComposerSubmit}>
            <button
              aria-label={isListening ? "Dừng ghi âm" : "Nói câu trả lời"}
              className={`mic-button${isListening ? " listening" : ""}`}
              onClick={toggleListening}
              type="button"
            >
              {isListening ? <Pause size={17} /> : <Mic size={17} />}
            </button>
            <input
              aria-label="Câu trả lời bằng tiếng Anh"
              autoComplete="off"
              className="chat-input"
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type or tap the mic to speak…"
              value={draft}
            />
            <button aria-label="Gửi câu trả lời" className="send-button" disabled={isSending} type="submit">
              <Send size={16} />
            </button>
          </form>
        </section>
        <aside className="coach-side">
          <section className="panel">
            <div className="card-heading">
              <h3>Chủ đề gợi ý</h3>
              <Lightbulb size={16} color="#d49538" />
            </div>
            {[
              "What do you like about your hometown?",
              "How do you usually spend your weekends?",
              "Describe a skill you would like to learn.",
            ].map((prompt) => (
              <button className="prompt-chip" key={prompt} onClick={() => setDraft(prompt)} type="button">
                {prompt}
              </button>
            ))}
          </section>
          <section className="panel">
            <div className="card-heading">
              <h3>Phản hồi tức thì</h3>
              <CheckCircle2 size={17} color="#4cab7e" />
            </div>
            <p className="eyebrow" style={{ lineHeight: 1.65, margin: 0 }}>
              Coach sẽ giúp bạn luyện phản xạ, chọn từ và cấu trúc câu. Đây là gợi ý học tập từ AI,
              không thay thế giám khảo hay điểm thi chính thức.
            </p>
          </section>
          <div className="notice">
            <Info size={15} />
            <span>
              Nhận diện giọng nói do trình duyệt cung cấp; nội dung bạn gửi được chuyển đến backend
              AI để tạo phản hồi. Bạn có thể nhập bằng bàn phím thay cho micro.
            </span>
          </div>
          {(aiConfigured === false ||
            supabaseConfigured === false ||
            (supabaseConfigured === true && profileReady === false)) && (
            <div className="notice">
              <Info size={15} />
              <span>
                {aiConfigured === false && "AI đang chờ cấu hình API key ở backend. "}
                {supabaseConfigured === false &&
                  "Đồng bộ đám mây chưa được cấu hình; tiến độ vẫn lưu trên thiết bị. "}
                {supabaseConfigured === true &&
                  profileReady === false &&
                  "Chưa tạo được hồ sơ học tự động; hãy bật Anonymous Sign-Ins trong Supabase. "}
                Có thể tiếp tục học; một số dịch vụ có thể chưa sẵn sàng.
              </span>
            </div>
          )}
          {aiConfigured && profileReady === true && (
            <div className="notice" style={{ borderColor: "#d5eddf", background: "#f2fbf6", color: "#397956" }}>
              <CheckCircle2 size={15} />
              <span>Xin chào Thanh Bình! Hồ sơ học đã sẵn sàng, không cần đăng nhập.</span>
            </div>
          )}
        </aside>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link aria-label="LingoPath - Trang chủ" className="brand" href="/">
          <span className="brand-mark"><AudioLines size={20} /></span>
          <span>LingoPath</span>
        </Link>
        <div className="sidebar-caption">Không gian học</div>
        <nav aria-label="Điều hướng chính" className="nav-list">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              aria-current={page === id ? "page" : undefined}
              className={`nav-item${page === id ? " active" : ""}`}
              key={id}
              onClick={() => (id === "vocabulary" ? openVocabularyReview() : setPage(id))}
              type="button"
            >
              <Icon size={17} strokeWidth={2} />
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-caption">Mục tiêu hiện tại</div>
        <div className="sidebar-bottom">
          <div className="inline-row" style={{ gap: 8, color: "#6357d7", fontSize: 12, fontWeight: 800 }}>
            <Target size={15} /> {course === "IELTS" ? "IELTS Academic" : "TOEIC"}
          </div>
          <p>{course === "IELTS" ? "Nền tảng → band 9.0" : "Listening & Reading · mở rộng 4 kỹ năng"}</p>
          <button className="text-link" onClick={() => setPage("roadmap")} type="button">
            Xem lộ trình <ArrowRight size={13} />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div>
              <div className="eyebrow">Thứ Hai · Học một chút mỗi ngày</div>
              <div className="topbar-title">{pageTitle}</div>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              aria-label="Đi tới AI Speaking"
              className="icon-button"
              onClick={() => setPage("speaking")}
              type="button"
            >
              <AudioLines size={17} />
            </button>
            <div aria-label="Hồ sơ học viên Thanh Bình" className="profile-chip">
              <span className="avatar">TB</span>
              <span>Thanh Bình</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          {page === "overview" && renderDashboard()}
          {page === "roadmap" && renderRoadmap()}
          {page === "speaking" && renderSpeaking()}
          {page === "vocabulary" && renderVocabulary()}
          {page === "practice" && renderPractice()}
          {page === "lesson" && renderLesson()}
          {course === "TOEIC" && (
            <div hidden={page !== "assessment"}>
              <ToeicAssessment
                onCourseChange={chooseCourse}
                onSkillCountChange={setToeicSkillCount}
                skillCount={toeicSkillCount}
              />
            </div>
          )}
          {page === "assessment" && course === "IELTS" && renderAssessment()}
          <footer className="page-footer">
            LingoPath là sản phẩm học tập độc lập, không liên kết hay được xác nhận bởi Cambridge,
            IELTS hoặc TOEIC.
          </footer>
        </div>
      </main>

      <nav aria-label="Điều hướng trên điện thoại" className="mobile-nav">
        {navigation.map(({ id, label, icon: Icon }) => (
          <button
            aria-current={page === id ? "page" : undefined}
            className={page === id ? "active" : ""}
            key={id}
            onClick={() => (id === "vocabulary" ? openVocabularyReview() : setPage(id))}
            type="button"
          >
            <Icon size={18} />
            <span>{label === "Luyện kỹ năng" ? "Luyện tập" : label === "Tổng quan" ? "Học" : label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function QuestionCard({
  index,
  question,
  selected,
  submitted,
  onSelect,
}: {
  index: number;
  question: ExerciseQuestion;
  selected: string | undefined;
  submitted: boolean;
  onSelect: (answer: string) => void;
}) {
  return (
    <div className="question-card">
      <strong className="question-prompt">{index + 1}. {question.prompt}</strong>
      <div className="answer-list">
        {question.options.map((option) => {
          const isSelected = selected === option;
          const stateClass = submitted && option === question.answer
            ? " correct"
            : submitted && isSelected
              ? " incorrect"
              : isSelected
                ? " selected"
                : "";
          return (
            <button
              aria-pressed={isSelected}
              className={`answer-option${stateClass}`}
              disabled={submitted}
              key={option}
              onClick={() => onSelect(option)}
              type="button"
            >
              {option}
            </button>
          );
        })}
      </div>
      {submitted && (
        <p className="question-explanation">
          {selected === question.answer ? "Đúng. " : `Đáp án: ${question.answer}. `}
          {question.explanation}
        </p>
      )}
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
  tone,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  tone: "purple" | "orange" | "blue" | "green";
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function WordCard({
  word,
  large = false,
  showMeaning = true,
}: {
  word: LearningWord;
  large?: boolean;
  showMeaning?: boolean;
}) {
  const [audioError, setAudioError] = useState("");

  const pronounce = () => {
    setAudioError("");
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setAudioError("Trình duyệt này chưa hỗ trợ phát âm.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    utterance.onerror = () => setAudioError("Không phát được âm thanh trên trình duyệt này.");
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="word-card" style={large ? { padding: 21 } : undefined}>
      <div className="word-top">
        <div>
          <strong style={large ? { fontSize: 32 } : undefined}>{word.word}</strong>
          <div className="pronunciation-row">
            <div className="pronunciation">{word.pronunciation} · {word.level}</div>
            <button
              aria-label={`Nghe phát âm ${word.word}`}
              className="word-audio-button"
              onClick={pronounce}
              title="Nghe phát âm"
              type="button"
            >
              <Volume2 aria-hidden="true" size={16} />
            </button>
          </div>
        </div>
        <span className="word-source-note">Từ vựng tự biên soạn</span>
      </div>
      {audioError && <p className="word-audio-error" role="status">{audioError}</p>}
      {showMeaning && <div className="word-meaning">{word.meaning}</div>}
      <p className="word-example">“{word.example}”</p>
    </div>
  );
}
