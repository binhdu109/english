export type Course = "IELTS" | "TOEIC";

export type Skill = "Speaking" | "Listening" | "Reading" | "Writing";

export type LearningWord = {
  word: string;
  pronunciation: string;
  meaning: string;
  example: string;
  level: string;
  options: string[];
};

export type ExerciseQuestion = {
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
};

export type LearningLesson = {
  title: string;
  duration: string;
  level: string;
  objective: string;
  content: string;
  example: string;
  audioScript?: string;
  questions: ExerciseQuestion[];
};

export type PlacementQuestion = ExerciseQuestion;

export const roadmap = [
  {
    title: "Nền tảng tiếng Anh",
    level: "Mất gốc → A1",
    description: "Phát âm cơ bản, từ vựng thiết yếu, cấu trúc câu và thói quen học.",
    score: "4–6 tuần",
  },
  {
    title: "Xây nền vững",
    level: "A1 → A2",
    description: "Ngữ pháp cốt lõi, nghe hội thoại chậm và viết câu rõ nghĩa.",
    score: "6–8 tuần",
  },
  {
    title: "Giao tiếp độc lập",
    level: "A2 → B1",
    description: "Mở rộng chủ đề, diễn đạt ý kiến và đọc văn bản đời sống.",
    score: "8–12 tuần",
  },
  {
    title: "Bứt phá trung cấp",
    level: "B1 → B2",
    description: "Kỹ thuật làm bài, lập luận, ghi chú nghe và viết có cấu trúc.",
    score: "12–20 tuần",
  },
  {
    title: "Luyện thi chuyên sâu",
    level: "B2 → C1",
    description: "Phân tích lỗi, tăng độ chính xác và luyện đề theo thời gian.",
    score: "Theo mục tiêu",
  },
  {
    title: "Mục tiêu IELTS 8.0–9.0",
    level: "C1 → C2",
    description: "Tinh chỉnh sắc thái, độ mạch lạc và độ chính xác học thuật.",
    score: "Cá nhân hóa",
  },
];

export const toeicRoadmap = [
  {
    title: "Nền tảng tiếng Anh",
    level: "Mất gốc → căn bản",
    description: "Phát âm, từ vựng thiết yếu, cấu trúc câu và ngữ pháp nền.",
    score: "Bắt đầu",
  },
  {
    title: "Làm quen định dạng TOEIC",
    level: "Căn bản → sơ trung cấp",
    description: "Nhận biết dạng câu hỏi, nghe câu ngắn và đọc câu đơn.",
    score: "Chặng 1",
  },
  {
    title: "Tăng độ chính xác",
    level: "Sơ trung cấp → trung cấp",
    description: "Luyện nghe hội thoại, đọc email và dùng từ trong môi trường công việc.",
    score: "Chặng 2",
  },
  {
    title: "Phát triển bốn kỹ năng",
    level: "Tùy chọn Speaking & Writing",
    description: "Bổ sung phản xạ nói và viết email/ý kiến theo dạng bài TOEIC.",
    score: "Mở rộng",
  },
  {
    title: "Luyện đề có chiến lược",
    level: "Trung cấp → nâng cao",
    description: "Quản lý thời gian, phân tích lỗi và luyện đề theo mục tiêu.",
    score: "Chặng 3",
  },
  {
    title: "Đạt mục tiêu cá nhân",
    level: "Lộ trình điều chỉnh",
    description: "Tập trung kỹ năng còn yếu; điểm số cần được kiểm tra bằng bài thi phù hợp.",
    score: "Cá nhân hóa",
  },
];

export const skillLabels: { name: Skill; detail: string }[] = [
  { name: "Listening", detail: "Nghe chủ động & bắt ý" },
  { name: "Reading", detail: "Đọc hiểu & từ vựng" },
  { name: "Writing", detail: "Viết có cấu trúc" },
  { name: "Speaking", detail: "Phát âm & phản xạ" },
];

export const ieltsWords: LearningWord[] = [
  {
    word: "resilient",
    pronunciation: "/rɪˈzɪliənt/",
    meaning: "kiên cường, có khả năng phục hồi",
    example: "Communities can be resilient in the face of change.",
    level: "B2",
    options: ["kiên cường", "tạm thời", "phức tạp", "có lợi"],
  },
  {
    word: "significant",
    pronunciation: "/sɪɡˈnɪfɪkənt/",
    meaning: "đáng kể, quan trọng",
    example: "The study found a significant change in behaviour.",
    level: "B1",
    options: ["đáng kể", "riêng tư", "ngẫu nhiên", "bất tiện"],
  },
  {
    word: "sustainable",
    pronunciation: "/səˈsteɪnəbl/",
    meaning: "bền vững",
    example: "Cities are looking for more sustainable transport.",
    level: "B2",
    options: ["bền vững", "đắt đỏ", "cổ xưa", "cạnh tranh"],
  },
];

export const toeicWords: LearningWord[] = [
  {
    word: "appointment",
    pronunciation: "/əˈpɔɪntmənt/",
    meaning: "cuộc hẹn",
    example: "Please confirm your appointment by email.",
    level: "A2",
    options: ["cuộc hẹn", "hóa đơn", "kho hàng", "hợp đồng"],
  },
  {
    word: "shipment",
    pronunciation: "/ˈʃɪpmənt/",
    meaning: "lô hàng, việc giao hàng",
    example: "The shipment is expected to arrive on Friday.",
    level: "B1",
    options: ["lô hàng", "cuộc họp", "thư mời", "bản báo cáo"],
  },
  {
    word: "efficient",
    pronunciation: "/ɪˈfɪʃnt/",
    meaning: "hiệu quả",
    example: "The new process is more efficient.",
    level: "B1",
    options: ["hiệu quả", "đông đúc", "thận trọng", "hàng năm"],
  },
];

export const cambridgeDictionaryUrl = (word: string) =>
  `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word)}`;

export const recommendedLessons: Record<Course, string[]> = {
  IELTS: [
    "Speaking Part 1: trả lời tự nhiên về thói quen",
    "Listening: nghe ý chính trong hội thoại",
    "Reading: tìm thông tin cụ thể (scanning)",
  ],
  TOEIC: [
    "Listening Part 2: câu hỏi và câu trả lời",
    "Reading Part 5: từ loại trong ngữ cảnh",
    "Business English: lịch hẹn và email",
  ],
};

export const skillLessonCounts: Record<Course, Record<Skill, string>> = {
  IELTS: {
    Listening: "12 phút · B1",
    Reading: "15 phút · B1",
    Writing: "20 phút · Task 2",
    Speaking: "8 phút · Part 1",
  },
  TOEIC: {
    Listening: "10 phút · Part 2",
    Reading: "12 phút · Part 5",
    Writing: "15 phút · Email",
    Speaking: "8 phút · Phản xạ",
  },
};

export const lessons: Record<Course, Record<Skill, LearningLesson>> = {
  IELTS: {
    Listening: {
      title: "Listening: nghe ý chính trong hội thoại",
      duration: "12 phút",
      level: "B1",
      objective: "Bắt thông tin cụ thể bằng cách nghe từ khóa về thời gian và địa điểm.",
      content:
        "Đọc câu hỏi trước khi nghe. Tập trung vào danh từ, con số và các từ chỉ thời gian; đừng cố dịch từng từ.",
      example: "Could we meet on Friday at ten thirty in room 204?",
      audioScript:
        "A: Could we meet on Friday at ten thirty? B: Yes, that works for me. Which room? A: Room two hundred and four.",
      questions: [
        {
          prompt: "Cuộc hẹn diễn ra vào lúc nào?",
          options: ["Thứ Sáu lúc 10:30", "Thứ Năm lúc 10:30", "Thứ Sáu lúc 2:04"],
          answer: "Thứ Sáu lúc 10:30",
          explanation: "Người nói xác nhận Friday at ten thirty.",
        },
        {
          prompt: "Cuộc hẹn ở phòng nào?",
          options: ["Phòng 104", "Phòng 204", "Phòng 240"],
          answer: "Phòng 204",
          explanation: "Thông tin cuối cùng là room two hundred and four.",
        },
      ],
    },
    Reading: {
      title: "Reading: tìm thông tin cụ thể (scanning)",
      duration: "15 phút",
      level: "B1",
      objective: "Quét nhanh văn bản để tìm ngày, giờ và thông tin được hỏi.",
      content:
        "Scanning là đọc lướt để tìm một chi tiết cụ thể. Xác định từ khóa trong câu hỏi trước, sau đó rà mắt tìm tên riêng, con số hoặc từ đồng nghĩa.",
      example:
        "The Greenfield Museum opens at 9 a.m. on weekdays. The last entry is at 4:30 p.m.",
      questions: [
        {
          prompt: "Ngày thường, bảo tàng mở cửa lúc mấy giờ?",
          options: ["8:30 a.m.", "9:00 a.m.", "4:30 p.m."],
          answer: "9:00 a.m.",
          explanation: "Văn bản ghi rõ opens at 9 a.m.",
        },
        {
          prompt: "Khách có thể vào muộn nhất lúc nào?",
          options: ["4:00 p.m.", "4:30 p.m.", "5:00 p.m."],
          answer: "4:30 p.m.",
          explanation: "Last entry nghĩa là lượt vào cửa cuối cùng.",
        },
      ],
    },
    Writing: {
      title: "Writing Task 2: viết câu chủ đề rõ ý",
      duration: "20 phút",
      level: "B1",
      objective: "Mở đoạn thân bài bằng một câu nêu luận điểm trực tiếp.",
      content:
        "Một đoạn thân bài tốt thường bắt đầu bằng luận điểm, sau đó giải thích và đưa ví dụ. Tránh đưa ví dụ trước khi người đọc biết ý chính.",
      example:
        "Public transport should be improved because it can reduce traffic congestion in large cities.",
      questions: [
        {
          prompt: "Câu nào nêu luận điểm rõ nhất cho chủ đề lợi ích của thư viện?",
          options: [
            "Libraries are buildings, and many people visit them.",
            "Public libraries provide equal access to reliable learning resources.",
            "For example, I borrowed a book last week.",
          ],
          answer: "Public libraries provide equal access to reliable learning resources.",
          explanation: "Câu này nêu một quan điểm có thể được giải thích và hỗ trợ bằng ví dụ.",
        },
        {
          prompt: "Sau câu chủ đề, bước nào giúp phát triển luận điểm tốt nhất?",
          options: [
            "Giải thích vì sao luận điểm hợp lý rồi đưa ví dụ phù hợp.",
            "Chuyển ngay sang một chủ đề hoàn toàn khác.",
            "Lặp lại nguyên văn câu chủ đề nhiều lần.",
          ],
          answer: "Giải thích vì sao luận điểm hợp lý rồi đưa ví dụ phù hợp.",
          explanation: "Giải thích và ví dụ tạo liên kết logic cho đoạn văn.",
        },
      ],
    },
    Speaking: {
      title: "Speaking Part 1: phát triển câu trả lời",
      duration: "8 phút",
      level: "B1",
      objective: "Trả lời trực tiếp, thêm một lý do và một chi tiết cá nhân.",
      content:
        "Với câu hỏi quen thuộc ở Part 1, hãy trả lời trực tiếp rồi phát triển thêm một lý do hoặc ví dụ ngắn. Không cần học thuộc bài dài.",
      example:
        "I enjoy cycling because it helps me relax. I usually ride along the river at weekends.",
      questions: [
        {
          prompt: "Câu trả lời nào phát triển ý tự nhiên hơn cho câu hỏi “Do you enjoy reading?”",
          options: [
            "Yes. I usually read short articles before bed because they help me unwind.",
            "Yes, yes, yes, I like reading very much, reading is good.",
            "Reading is a word with seven letters.",
          ],
          answer: "Yes. I usually read short articles before bed because they help me unwind.",
          explanation: "Câu trả lời trực tiếp, có thói quen và lý do cụ thể.",
        },
        {
          prompt: "Sau khi trả lời trực tiếp, nên thêm điều gì?",
          options: ["Một lý do hoặc chi tiết liên quan", "Một câu trả lời không liên quan", "Chỉ lặp lại câu hỏi"],
          answer: "Một lý do hoặc chi tiết liên quan",
          explanation: "Một chi tiết ngắn giúp câu trả lời tự nhiên và đầy đủ hơn.",
        },
      ],
    },
  },
  TOEIC: {
    Listening: {
      title: "TOEIC Listening Part 2: câu hỏi và phản hồi",
      duration: "10 phút",
      level: "A2",
      objective: "Nhận diện từ để hỏi và chọn phản hồi phù hợp về nghĩa.",
      content:
        "Trong Part 2, nghe từ đầu câu hỏi (Who, Where, When, Why, How) để xác định loại thông tin cần nghe. Đáp án đúng có thể diễn đạt lại ý thay vì lặp nguyên từ.",
      example: "Where should I leave these documents? — On the manager’s desk.",
      audioScript:
        "Where should I leave these documents? On the manager's desk. When will the delivery arrive? It should be here by noon.",
      questions: [
        {
          prompt: "Người nói nên để tài liệu ở đâu?",
          options: ["Trên bàn của quản lý", "Ở quầy lễ tân", "Trong phòng họp"],
          answer: "Trên bàn của quản lý",
          explanation: "Câu trả lời chỉ vị trí: on the manager’s desk.",
        },
        {
          prompt: "Đơn giao hàng dự kiến đến khi nào?",
          options: ["Trước 9 giờ", "Trước buổi trưa", "Cuối ngày"],
          answer: "Trước buổi trưa",
          explanation: "By noon nghĩa là trước hoặc vào buổi trưa.",
        },
      ],
    },
    Reading: {
      title: "TOEIC Reading Part 5: từ loại trong ngữ cảnh",
      duration: "12 phút",
      level: "A2",
      objective: "Dùng vị trí ngữ pháp để xác định dạng từ cần điền.",
      content:
        "Quan sát từ đứng trước và sau chỗ trống. Sau mạo từ thường là danh từ; sau động từ nối có thể là tính từ; trạng từ thường bổ nghĩa cho động từ hoặc tính từ.",
      example: "The updated schedule is available online.",
      questions: [
        {
          prompt: "The team completed the project ______ and under budget.",
          options: ["success", "successful", "successfully"],
          answer: "successfully",
          explanation: "Từ cần bổ nghĩa cho động từ completed, nên dùng trạng từ successfully.",
        },
        {
          prompt: "Please send the final ______ to the client by Friday.",
          options: ["document", "documented", "documenting"],
          answer: "document",
          explanation: "Sau final cần danh từ document làm tân ngữ của send.",
        },
      ],
    },
    Writing: {
      title: "TOEIC Writing: viết email xác nhận lịch hẹn",
      duration: "15 phút",
      level: "A2",
      objective: "Viết email ngắn, nêu mục đích, thông tin cần xác nhận và lời kết lịch sự.",
      content:
        "Email công việc nên có lời chào, mục đích rõ ràng, chi tiết hành động hoặc thời gian, và lời kết lịch sự. Ưu tiên câu ngắn, dễ hiểu.",
      example:
        "Hello Ms. Lee, I am writing to confirm our meeting on Tuesday at 2 p.m. Please let me know if you need to change the time. Best regards, Minh",
      questions: [
        {
          prompt: "Câu mở đầu nào nêu rõ mục đích email xác nhận cuộc họp?",
          options: [
            "I am writing to confirm our meeting on Tuesday.",
            "Tuesday is a day of the week.",
            "Please see the attached files yesterday.",
          ],
          answer: "I am writing to confirm our meeting on Tuesday.",
          explanation: "Câu này nói trực tiếp mục đích và thời gian cuộc họp.",
        },
        {
          prompt: "Câu kết nào lịch sự và phù hợp trong email công việc?",
          options: ["Whatever. Bye.", "Please let me know if you have any questions.", "You must answer now."],
          answer: "Please let me know if you have any questions.",
          explanation: "Đây là lời đề nghị phản hồi lịch sự, chuyên nghiệp.",
        },
      ],
    },
    Speaking: {
      title: "TOEIC Speaking: trả lời câu hỏi về công việc",
      duration: "8 phút",
      level: "A2",
      objective: "Trả lời câu hỏi quen thuộc bằng một ý chính và một chi tiết hỗ trợ.",
      content:
        "Trong phần trả lời ngắn, nói đúng trọng tâm trước. Thêm một lý do, ví dụ hoặc chi tiết về thời gian để câu trả lời rõ ràng hơn.",
      example:
        "I work in customer support. I help clients solve problems and usually work with a small team.",
      questions: [
        {
          prompt: "Câu nào trả lời rõ nhất cho “What do you do at work?”",
          options: [
            "I work in sales, and I speak with customers every day.",
            "Work is a place, and every day is a day.",
            "Yes, I like the colour blue.",
          ],
          answer: "I work in sales, and I speak with customers every day.",
          explanation: "Câu trả lời nêu công việc và thêm nhiệm vụ cụ thể.",
        },
        {
          prompt: "Cách nào giúp câu trả lời ngắn đầy đủ hơn?",
          options: ["Thêm một chi tiết cụ thể có liên quan", "Nói thật nhanh không ngắt nghỉ", "Đổi sang chủ đề khác"],
          answer: "Thêm một chi tiết cụ thể có liên quan",
          explanation: "Chi tiết cụ thể làm rõ ý mà không cần nói quá dài.",
        },
      ],
    },
  },
};

export const placementTests: Record<Course, PlacementQuestion[]> = {
  IELTS: [
    {
      prompt: "Choose the correct sentence.",
      options: ["She work in a library.", "She works in a library.", "She working in a library."],
      answer: "She works in a library.",
      explanation: "Ở hiện tại đơn, chủ ngữ ngôi thứ ba số ít dùng động từ thêm -s.",
    },
    {
      prompt: "The word “resilient” is closest in meaning to:",
      options: ["able to recover", "very expensive", "easy to forget"],
      answer: "able to recover",
      explanation: "Resilient mô tả khả năng phục hồi sau khó khăn hoặc thay đổi.",
    },
    {
      prompt: "I have lived here ______ 2020.",
      options: ["for", "since", "during"],
      answer: "since",
      explanation: "Since đi với mốc thời gian bắt đầu; for đi với khoảng thời gian.",
    },
    {
      prompt: "Choose the best linking word: “The bus is convenient. ______, it can be crowded at rush hour.”",
      options: ["However", "For example", "Because"],
      answer: "However",
      explanation: "However dùng để nối hai ý tương phản.",
    },
    {
      prompt: "Which sentence gives a clear supporting reason?",
      options: [
        "Public parks are useful because they give residents space to exercise.",
        "Public parks are green, parks, and public.",
        "I saw a park yesterday, so this topic is finished.",
      ],
      answer: "Public parks are useful because they give residents space to exercise.",
      explanation: "Câu này đưa ra luận điểm và lý do liên quan để hỗ trợ.",
    },
  ],
  TOEIC: [
    {
      prompt: "Please confirm your ______ for the client meeting.",
      options: ["appointment", "appliance", "applicant"],
      answer: "appointment",
      explanation: "Appointment là cuộc hẹn đã được sắp xếp.",
    },
    {
      prompt: "The new software makes the process more ______.",
      options: ["efficient", "efficiency", "efficiently"],
      answer: "efficient",
      explanation: "Sau makes the process more cần tính từ efficient.",
    },
    {
      prompt: "Where can I find the updated price list?",
      options: [
        "It is attached to the email.",
        "The list was expensive.",
        "At three o’clock yesterday.",
      ],
      answer: "It is attached to the email.",
      explanation: "Câu hỏi Where cần một câu trả lời về vị trí.",
    },
    {
      prompt: "The shipment is expected to arrive ______ Friday.",
      options: ["in", "on", "at"],
      answer: "on",
      explanation: "Dùng on với ngày trong tuần.",
    },
    {
      prompt: "Choose the most professional email closing.",
      options: ["Best regards,", "See ya, maybe.", "Answer me fast."],
      answer: "Best regards,",
      explanation: "Best regards là cách kết email công việc lịch sự.",
    },
  ],
};

export const getPlacementFeedback = (course: Course, score: number) => {
  if (score <= 1) return "Nên bắt đầu từ phần nền tảng và luyện các cấu trúc căn bản.";
  if (score <= 3) return "Bạn đã có một số nền tảng. Hãy học theo chặng A1–A2 rồi làm lại bài đánh giá.";
  return course === "IELTS"
    ? "Bạn có nền tảng khá tốt. Hãy thử các bài B1 và tiếp tục luyện đủ bốn kỹ năng."
    : "Bạn có nền tảng khá tốt. Hãy thử các bài TOEIC Part 2 và Part 5 ở mức cao hơn.";
};

