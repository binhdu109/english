"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Image,
  Languages,
  Link2,
  Puzzle,
  RotateCcw,
  Shuffle,
  Volume2,
  type LucideIcon,
} from "lucide-react";
import type { Course, LearningWord } from "@/lib/learning-data";
import styles from "./vocabulary-games.module.css";

type GameId =
  | "picture"
  | "sentence"
  | "phrase"
  | "matching"
  | "listen-write"
  | "listen-translate";

type SentenceToken = { id: number; text: string };
type Feedback = { type: "success" | "retry" | "info"; text: string };

type GamePrompt = {
  illustration: string;
  illustrationLabel: string;
  pictureClue: string;
  phrase: string;
  translation: string;
};

const gamePrompts: Record<string, GamePrompt> = {
  resilient: {
    illustration: "🌱🌧️",
    illustrationLabel: "Một mầm cây tiếp tục mọc sau cơn mưa",
    pictureClue: "A plant keeps growing after a storm.",
    phrase: "a ____ community",
    translation: "Các cộng đồng có thể kiên cường trước sự thay đổi.",
  },
  significant: {
    illustration: "📊⬆️",
    illustrationLabel: "Biểu đồ cho thấy một thay đổi đáng kể",
    pictureClue: "A change that matters a lot.",
    phrase: "a ____ improvement",
    translation: "Nghiên cứu phát hiện một thay đổi đáng kể trong hành vi.",
  },
  sustainable: {
    illustration: "🌍♻️",
    illustrationLabel: "Trái đất và biểu tượng tái chế",
    pictureClue: "A way of living that is kind to the environment.",
    phrase: "____ transport",
    translation: "Các thành phố đang tìm kiếm phương tiện giao thông bền vững hơn.",
  },
  appointment: {
    illustration: "📅🕒",
    illustrationLabel: "Lịch có một cuộc hẹn được đặt giờ",
    pictureClue: "A scheduled meeting with someone.",
    phrase: "confirm an ____",
    translation: "Vui lòng xác nhận cuộc hẹn của bạn qua email.",
  },
  shipment: {
    illustration: "📦🚚",
    illustrationLabel: "Một kiện hàng đang được vận chuyển",
    pictureClue: "Goods being delivered from one place to another.",
    phrase: "receive the ____",
    translation: "Lô hàng dự kiến sẽ đến vào thứ Sáu.",
  },
  efficient: {
    illustration: "⚙️⚡",
    illustrationLabel: "Bánh răng hoạt động nhanh và hiệu quả",
    pictureClue: "Getting a task done well without wasting time.",
    phrase: "an ____ process",
    translation: "Quy trình mới hiệu quả hơn.",
  },
};

const games: {
  id: GameId;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "picture",
    title: "Nhìn hình đoán từ",
    description: "Quan sát hình minh họa rồi nhập từ tiếng Anh.",
    icon: Image,
  },
  {
    id: "sentence",
    title: "Xây câu",
    description: "Sắp xếp các từ để tạo thành câu đúng.",
    icon: Shuffle,
  },
  {
    id: "phrase",
    title: "Hoàn thành cụm từ",
    description: "Điền từ còn thiếu để hoàn thiện cụm từ.",
    icon: Puzzle,
  },
  {
    id: "matching",
    title: "Nối từ",
    description: "Ghép từ tiếng Anh với nghĩa tiếng Việt.",
    icon: Link2,
  },
  {
    id: "listen-write",
    title: "Nghe và viết lại",
    description: "Nghe câu tiếng Anh rồi tự viết lại.",
    icon: Headphones,
  },
  {
    id: "listen-translate",
    title: "Nghe và dịch",
    description: "Nghe câu tiếng Anh rồi dịch sang tiếng Việt.",
    icon: Languages,
  },
];

function normalizeText(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ");
}

function makeSentenceTokens(sentence: string): SentenceToken[] {
  return sentence
    .trim()
    .split(/\s+/)
    .map((text, id) => ({ id, text }));
}

function shuffleSentence(sentence: string): SentenceToken[] {
  const tokens = makeSentenceTokens(sentence);

  for (let index = tokens.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [tokens[index], tokens[swapIndex]] = [tokens[swapIndex], tokens[index]];
  }

  if (tokens.length > 1 && tokens.every((token, index) => token.id === index)) {
    tokens.push(tokens.shift()!);
  }

  return tokens;
}

export function VocabularyGames({
  course,
  words,
}: {
  course: Course;
  words: LearningWord[];
}) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [sentenceBank, setSentenceBank] = useState<SentenceToken[]>([]);
  const [sentenceAnswer, setSentenceAnswer] = useState<SentenceToken[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<number | null>(null);
  const [matchedWords, setMatchedWords] = useState<number[]>([]);
  const [translationRevealed, setTranslationRevealed] = useState(false);

  const word = words.length > 0 ? words[roundIndex % words.length] : null;
  const prompt = word ? gamePrompts[word.word] : undefined;
  const meaningOrder = words.map((_, index) =>
    words.length > 1 ? (index + 1) % words.length : index,
  );

  const startGame = (gameId: GameId) => {
    setActiveGame(gameId);
    setRoundIndex(0);
    setAnswer("");
    setFeedback(null);
    setSentenceAnswer([]);
    setSentenceBank(
      gameId === "sentence" && words[0]
        ? shuffleSentence(words[0].example)
        : [],
    );
    setSelectedMatch(null);
    setMatchedWords([]);
    setTranslationRevealed(false);
  };

  const returnToGames = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setActiveGame(null);
    setAnswer("");
    setFeedback(null);
  };

  const nextRound = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const nextIndex = (roundIndex + 1) % words.length;
    setRoundIndex(nextIndex);
    setAnswer("");
    setFeedback(null);
    setTranslationRevealed(false);
    setSentenceAnswer([]);
    setSentenceBank(
      activeGame === "sentence"
        ? shuffleSentence(words[nextIndex].example)
        : [],
    );
  };

  const playSentence = () => {
    if (!word) return;
    if (!("speechSynthesis" in window)) {
      setFeedback({
        type: "info",
        text: "Trình duyệt này chưa hỗ trợ phát giọng đọc.",
      });
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.example);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    utterance.onerror = () =>
      setFeedback({
        type: "info",
        text: "Không phát được âm thanh trên trình duyệt này.",
      });
    window.speechSynthesis.speak(utterance);
  };

  const checkAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!word || !activeGame) return;

    const expected =
      activeGame === "picture" || activeGame === "phrase"
        ? word.word
        : word.example;

    if (normalizeText(answer) === normalizeText(expected)) {
      setFeedback({ type: "success", text: "Chính xác!" });
    } else {
      const correctAnswer =
        activeGame === "picture" || activeGame === "phrase"
          ? word.word
          : word.example;
      setFeedback({
        type: "retry",
        text: `Chưa chính xác. Đáp án: ${correctAnswer}`,
      });
    }
  };

  const submitSentence = () => {
    if (!word || sentenceBank.length > 0 || sentenceAnswer.length === 0) return;
    const composed = sentenceAnswer.map((token) => token.text).join(" ");
    setFeedback(
      normalizeText(composed) === normalizeText(word.example)
        ? { type: "success", text: "Bạn đã xếp câu đúng!" }
        : { type: "retry", text: `Câu đúng: ${word.example}` },
    );
  };

  const chooseMatchWord = (index: number) => {
    if (matchedWords.includes(index)) return;
    setSelectedMatch(index);
    setFeedback(null);
  };

  const chooseMatchMeaning = (index: number) => {
    if (matchedWords.includes(index)) return;
    if (selectedMatch === null) {
      setFeedback({
        type: "info",
        text: "Hãy chọn một từ tiếng Anh trước.",
      });
      return;
    }

    if (selectedMatch === index) {
      const nextMatched = [...matchedWords, index];
      setMatchedWords(nextMatched);
      setFeedback(
        nextMatched.length === words.length
          ? { type: "success", text: "Tuyệt vời! Bạn đã nối đúng tất cả." }
          : { type: "success", text: "Nối đúng rồi!" },
      );
    } else {
      setFeedback({ type: "retry", text: "Chưa đúng, hãy thử nối lại nhé." });
    }
    setSelectedMatch(null);
  };

  const revealTranslation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!answer.trim()) return;
    setTranslationRevealed(true);
    setFeedback({
      type: "info",
      text: "Hãy đối chiếu câu trả lời với bản dịch tham khảo.",
    });
  };

  if (!word) {
    return (
      <section className={styles.panel}>
        <h3>Trò chơi từ vựng</h3>
        <p>Chưa có từ vựng cho khóa học này.</p>
      </section>
    );
  }

  if (!activeGame) {
    return (
      <section className={styles.panel}>
        <div className={styles.sectionHeading}>
          <div>
            <h3>Trò chơi từ vựng</h3>
            <p>Chọn trò chơi để luyện từ {course} theo nhiều cách.</p>
          </div>
          <span className={styles.courseTag}>{course} · {words.length} từ</span>
        </div>
        <div className={styles.gameGrid}>
          {games.map(({ id, title, description, icon: Icon }) => (
            <button
              className={styles.gameCard}
              key={id}
              onClick={() => startGame(id)}
              type="button"
            >
              <span className={styles.gameIcon}>
                <Icon aria-hidden="true" size={19} />
              </span>
              <span className={styles.gameCardTitle}>{title}</span>
              <span className={styles.gameCardDescription}>{description}</span>
              <ArrowRight
                aria-hidden="true"
                className={styles.gameCardArrow}
                size={16}
              />
            </button>
          ))}
        </div>
      </section>
    );
  }

  const activeGameInfo = games.find((game) => game.id === activeGame);
  const isTranslationGame = activeGame === "listen-translate";
  const showNextRound =
    feedback?.type === "success" ||
    feedback?.type === "retry" ||
    (isTranslationGame && translationRevealed);

  return (
    <section className={`${styles.panel} ${styles.activePanel}`}>
      <div className={styles.gameTopBar}>
        <button
          className={styles.backButton}
          onClick={returnToGames}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Tất cả trò chơi
        </button>
        <span className={styles.courseTag}>
          {course} · {roundIndex + 1}/{words.length}
        </span>
      </div>

      <div className={styles.activeHeading}>
        <h3>{activeGameInfo?.title}</h3>
        <p>{activeGameInfo?.description}</p>
      </div>

      {activeGame === "picture" && prompt && (
        <div className={styles.exercise}>
          <div
            aria-label={prompt.illustrationLabel}
            className={styles.pictureCard}
            role="img"
          >
            <span aria-hidden="true">{prompt.illustration}</span>
            <p>{prompt.pictureClue}</p>
          </div>
          <form className={styles.answerForm} onSubmit={checkAnswer}>
            <label htmlFor="picture-answer">Từ tiếng Anh là gì?</label>
            <div className={styles.answerRow}>
              <input
                autoComplete="off"
                id="picture-answer"
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="Nhập từ bạn đoán..."
                value={answer}
              />
              <button className={styles.primaryButton} type="submit">
                Kiểm tra
              </button>
            </div>
          </form>
        </div>
      )}

      {activeGame === "sentence" && (
        <div className={styles.exercise}>
          <p className={styles.instruction}>
            Chạm vào các từ theo đúng thứ tự để tạo thành câu.
          </p>
          <div aria-label="Câu đang xếp" className={styles.sentenceBoard}>
            {sentenceAnswer.length === 0 ? (
              <span className={styles.boardHint}>Các từ đã chọn sẽ hiện ở đây</span>
            ) : (
              sentenceAnswer.map((token) => (
                <button
                  className={`${styles.token} ${styles.selectedToken}`}
                  key={token.id}
                  onClick={() => {
                    setSentenceAnswer((current) =>
                      current.filter((item) => item.id !== token.id),
                    );
                    setSentenceBank((current) =>
                      [...current, token].sort((a, b) => a.id - b.id),
                    );
                    setFeedback(null);
                  }}
                  type="button"
                >
                  {token.text}
                </button>
              ))
            )}
          </div>
          <div aria-label="Các từ có thể chọn" className={styles.tokenBank}>
            {sentenceBank.map((token) => (
              <button
                className={styles.token}
                key={token.id}
                onClick={() => {
                  setSentenceBank((current) =>
                    current.filter((item) => item.id !== token.id),
                  );
                  setSentenceAnswer((current) => [...current, token]);
                  setFeedback(null);
                }}
                type="button"
              >
                {token.text}
              </button>
            ))}
          </div>
          <button
            className={styles.primaryButton}
            disabled={sentenceAnswer.length !== sentenceBank.length + sentenceAnswer.length}
            onClick={submitSentence}
            type="button"
          >
            Kiểm tra câu
          </button>
        </div>
      )}

      {activeGame === "phrase" && prompt && (
        <div className={styles.exercise}>
          <p className={styles.instruction}>
            Điền từ vựng đang học vào chỗ trống:
          </p>
          <div className={styles.phraseCard}>{prompt.phrase}</div>
          <form className={styles.answerForm} onSubmit={checkAnswer}>
            <label htmlFor="phrase-answer">Từ còn thiếu</label>
            <div className={styles.answerRow}>
              <input
                autoComplete="off"
                id="phrase-answer"
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="Nhập từ còn thiếu..."
                value={answer}
              />
              <button className={styles.primaryButton} type="submit">
                Kiểm tra
              </button>
            </div>
          </form>
        </div>
      )}

      {activeGame === "matching" && (
        <div className={styles.exercise}>
          <p className={styles.instruction}>
            Chọn một từ tiếng Anh, sau đó chọn nghĩa tương ứng.
          </p>
          <div className={styles.matchingGrid}>
            <div className={styles.matchingColumn}>
              <h4>Từ tiếng Anh</h4>
              {words.map((item, index) => (
                <button
                  aria-pressed={selectedMatch === index}
                  className={`${styles.matchButton} ${
                    selectedMatch === index ? styles.matchSelected : ""
                  } ${matchedWords.includes(index) ? styles.matchCorrect : ""}`}
                  disabled={matchedWords.includes(index)}
                  key={item.word}
                  onClick={() => chooseMatchWord(index)}
                  type="button"
                >
                  {item.word}
                </button>
              ))}
            </div>
            <div className={styles.matchingColumn}>
              <h4>Nghĩa tiếng Việt</h4>
              {meaningOrder.map((index) => (
                <button
                  className={`${styles.matchButton} ${
                    matchedWords.includes(index) ? styles.matchCorrect : ""
                  }`}
                  disabled={matchedWords.includes(index)}
                  key={words[index].word}
                  onClick={() => chooseMatchMeaning(index)}
                  type="button"
                >
                  {words[index].meaning}
                </button>
              ))}
            </div>
          </div>
          {matchedWords.length === words.length && (
            <button
              className={styles.secondaryButton}
              onClick={() => startGame("matching")}
              type="button"
            >
              <RotateCcw aria-hidden="true" size={15} />
              Chơi lại
            </button>
          )}
        </div>
      )}

      {(activeGame === "listen-write" || isTranslationGame) && (
        <div className={styles.exercise}>
          <div className={styles.audioPrompt}>
            <button
              className={styles.audioButton}
              onClick={playSentence}
              type="button"
            >
              <Volume2 aria-hidden="true" size={18} />
              Nghe câu tiếng Anh
            </button>
            <p>Nhấn để nghe lại nếu cần. Câu được đọc bằng giọng tổng hợp.</p>
          </div>

          {isTranslationGame ? (
            <>
              <form className={styles.answerForm} onSubmit={revealTranslation}>
                <label htmlFor="translation-answer">
                  Viết bản dịch tiếng Việt
                </label>
                <textarea
                  id="translation-answer"
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Nhập bản dịch của bạn..."
                  rows={3}
                  value={answer}
                />
                <button
                  className={styles.primaryButton}
                  disabled={!answer.trim()}
                  type="submit"
                >
                  Xem bản dịch tham khảo
                </button>
              </form>
              {translationRevealed && prompt && (
                <div className={styles.translationReview}>
                  <strong>Bản dịch tham khảo</strong>
                  <p>{prompt.translation}</p>
                  <span>Tự đánh giá bản dịch của bạn:</span>
                  <div className={styles.selfReviewButtons}>
                    <button
                      className={styles.secondaryButton}
                      onClick={() =>
                        setFeedback({
                          type: "success",
                          text: "Tốt lắm! Bạn đã nắm được ý câu.",
                        })
                      }
                      type="button"
                    >
                      Mình dịch ổn
                    </button>
                    <button
                      className={styles.secondaryButton}
                      onClick={() =>
                        setFeedback({
                          type: "info",
                          text: "Đã ghi nhận. Hãy xem lại bản dịch rồi thử câu tiếp theo.",
                        })
                      }
                      type="button"
                    >
                      Cần ôn lại
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <form className={styles.answerForm} onSubmit={checkAnswer}>
              <label htmlFor="listening-answer">
                Viết lại câu tiếng Anh bạn nghe được
              </label>
              <textarea
                autoComplete="off"
                id="listening-answer"
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="Nhập lại toàn bộ câu..."
                rows={3}
                value={answer}
              />
              <button
                className={styles.primaryButton}
                disabled={!answer.trim()}
                type="submit"
              >
                Kiểm tra câu
              </button>
            </form>
          )}
        </div>
      )}

      {feedback && (
        <p
          aria-live="polite"
          className={`${styles.feedback} ${styles[feedback.type]}`}
          role="status"
        >
          {feedback.type === "success" && (
            <CheckCircle2 aria-hidden="true" size={17} />
          )}
          {feedback.text}
        </p>
      )}

      {showNextRound && activeGame !== "matching" && (
        <button
          className={styles.nextButton}
          onClick={nextRound}
          type="button"
        >
          Từ tiếp theo <ArrowRight aria-hidden="true" size={15} />
        </button>
      )}
    </section>
  );
}
