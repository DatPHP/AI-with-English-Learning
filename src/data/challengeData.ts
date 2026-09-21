export interface ChallengeKeyword {
  word: string;
  meaning: string;
  example: string;
  phonetic?: string;
  collocations?: string[];
}

export interface ChallengeQuestion {
  question: string;
  description: string; // Flow: "A → B → C"
  ideaFormula: string[]; // ["Mục tiêu (Goal)", "Lý do (Reason)", "Mốc thời gian (Time Frame)"]
  bulletPoints: string[]; // Gợi ý chi tiết từng khía cạnh
  starters: string[]; // Gợi ý mở đầu
  sampleHighBand?: string;
}

export interface ChallengeDay {
  day: number;
  stage: 1 | 2 | 3;
  stageName: string;
  title: string;
  subtitle: string;
  category: string;
  icon: string;
  accentColor: 'emerald' | 'blue' | 'indigo' | 'purple' | 'amber';
  grammarFocus?: string;
  keywords: ChallengeKeyword[];
  questions: ChallengeQuestion[];
}

export const speakingChallengeData: ChallengeDay[] = [
  // ==================== GIAI ĐOẠN 1: CƠ BẢN VÀ HẰNG NGÀY (DAY 1 - DAY 10) ====================
  {
    day: 1,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Setting Your English Goals",
    subtitle: "Học từ vựng về mục tiêu học tập, phương pháp học, động lực và các khó khăn khi học tiếng Anh.",
    category: "Mục tiêu & Động lực",
    icon: "Target",
    accentColor: "emerald",
    grammarFocus: "Cấu trúc đặt mục tiêu: My goal is to + V / I strive to + V / I hope to reach this goal by + time.",
    keywords: [
      { word: "set a goal", meaning: "đặt mục tiêu", example: "I set a goal to achieve an IELTS band score of 7.5 this year." },
      { word: "long-term goal", meaning: "mục tiêu dài hạn", example: "My long-term goal is to achieve a 7.5 in IELTS." },
      { word: "short-term goal", meaning: "mục tiêu ngắn hạn", example: "A short-term goal of mine is to improve my daily vocabulary." },
      { word: "immerse yourself in", meaning: "đắm mình vào ngôn ngữ", example: "To improve fast, you must immerse yourself in the language every day." },
      { word: "consistent practice", meaning: "việc luyện tập kiên trì", example: "Consistent practice is the key to mastering any language." },
      { word: "stay motivated", meaning: "giữ vững động lực", example: "I try to stay motivated by tracking my progress every week." },
      { word: "make progress", meaning: "tiến bộ từng ngày", example: "I feel happy whenever I make progress, even small improvements." },
      { word: "study plan", meaning: "kế hoạch học tập", example: "Having a study plan helps me stay on the right track." },
      { word: "track my progress", meaning: "theo dõi tiến độ", example: "I use a notebook or app to track my progress and daily practice." },
      { word: "break down barriers", meaning: "phá vỡ rào cản", example: "Learning English helps me break down barriers and connect with people globally." },
      { word: "set realistic expectations", meaning: "đặt kỳ vọng thực tế", example: "You need to set realistic expectations and be patient with your progress." }
    ],
    questions: [
      {
        question: "Why do you want to learn English?",
        description: "goal → reason → time frame",
        ideaFormula: ["Mục tiêu cụ thể (Goal)", "Giải thích lý do (Reason)", "Thời gian hoàn thành (Time Frame)"],
        bulletPoints: [
          "Mở đầu với mục tiêu cụ thể (e.g., to travel the world, speak confidently, advance my career).",
          "Giải thích lý do quan trọng (e.g., for global job opportunities, studying abroad, personal growth).",
          "Thêm thời gian dự kiến hoàn thành mục tiêu (e.g., within 6 months, by the end of this year)."
        ],
        starters: [
          "Well, my main goal right now is to...",
          "I want to achieve this because...",
          "I hope I can reach this target by..."
        ],
        sampleHighBand: "Well, my primary goal right now is to achieve an IELTS band score of 7.5. I am striving for this because it will unlock overseas scholarship opportunities and allow me to work in an international corporate environment. I hope to reach this milestone by the end of this year through daily consistent practice."
      },
      {
        question: "How do you stay motivated when studying English?",
        description: "method → benefit → example",
        ideaFormula: ["Phương pháp duy trì động lực (Method)", "Tác dụng tích cực (Benefit)", "Ví dụ thực tế (Example)"],
        bulletPoints: [
          "Nêu cách giữ động lực (e.g., tracking progress daily, rewarding yourself, joining speaking clubs).",
          "Giải thích tác dụng (e.g., gives a sense of accomplishment, kicks off positive habits).",
          "Đưa ra ví dụ cụ thể (e.g., recording myself every day makes me feel organized and ready)."
        ],
        starters: [
          "One thing that really helps me is...",
          "One habit I rely on is...",
          "Whenever I feel discouraged, I..."
        ],
        sampleHighBand: "One habit I rely heavily on is tracking my daily milestones on an interactive app. This approach gives me an immense sense of accomplishment and prevents burnout. For example, checking off completed flashcards and speaking drills each morning kick-starts my day with high energy."
      },
      {
        question: "How do you organize your English study schedule?",
        description: "plan → reason → example",
        ideaFormula: ["Cách sắp xếp thời gian (Plan)", "Lý do hiệu quả (Reason)", "Ví dụ áp dụng (Example)"],
        bulletPoints: [
          "Nêu cách bạn sắp xếp thời gian học (e.g., setting weekly goals, dividing skills by day).",
          "Giải thích lý do cách này hiệu quả (e.g., avoid feeling overwhelmed, stay consistent).",
          "Ví dụ áp dụng hằng ngày (e.g., vocabulary in the morning, speaking practice in the evening)."
        ],
        starters: [
          "First, I usually divide my study schedule into...",
          "One strategy that works well for me is...",
          "This routine helps me because..."
        ],
        sampleHighBand: "One strategy that works wonders for me is breaking my study routine into focused 20-minute chunks. This helps me avoid cognitive fatigue and stay disciplined. For instance, I review vocabulary over morning coffee and record speaking responses right after work."
      }
    ]
  },
  {
    day: 2,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Introducing Yourself and Your Background",
    subtitle: "Học từ vựng về giới thiệu bản thân, nơi ở, gia đình, công việc và sở thích cá nhân.",
    category: "Bản thân & Nguồn gốc",
    icon: "User",
    accentColor: "emerald",
    grammarFocus: "Cách dùng thì hiện tại đơn & hiện tại hoàn thành khi nói về kinh nghiệm và nguồn gốc.",
    keywords: [
      { word: "be originally from", meaning: "đến từ (quê quán)", example: "I’m originally from Da Lat, but I moved to Ho Chi Minh City for work." },
      { word: "currently based in", meaning: "hiện đang sinh sống tại", example: "I am currently based in Hanoi for work and study purposes." },
      { word: "introverted / extroverted", meaning: "hướng nội / hướng ngoại", example: "I’m quite introverted, but I open up easily with people I trust." },
      { word: "major in (v) / major (n)", meaning: "chuyên ngành học", example: "My major at university was computer science." },
      { word: "professional experience", meaning: "kinh nghiệm chuyên môn", example: "I have over three years of professional experience in software engineering." },
      { word: "relaxing lifestyle", meaning: "lối sống thư thái, bình yên", example: "I prefer a quiet, relaxing lifestyle rather than a hectic city pace." },
      { word: "strengths and weaknesses", meaning: "điểm mạnh và điểm yếu", example: "One of my strengths is perseverance, while my weakness is being overly detail-oriented." }
    ],
    questions: [
      {
        question: "Can you introduce yourself?",
        description: "name/age → hometown → job/study",
        ideaFormula: ["Họ tên & Tuổi (Name/Age)", "Quê quán & Nơi ở (Hometown/Location)", "Học vấn & Công việc (Job/Study)"],
        bulletPoints: [
          "Bắt đầu bằng tên, tuổi và công việc hiện tại (e.g., My name is Nam, and I work in technology).",
          "Thêm thông tin về quê quán hoặc nơi đang sống (e.g., I'm originally from Da Nang, but living in Hanoi).",
          "Giải thích ngắn gọn chuyên môn hoặc học vấn (e.g., I graduated with a degree in Marketing)."
        ],
        starters: [
          "My name is... and I'm currently working as...",
          "I'm originally from..., but at the moment I live in...",
          "Regarding my background, I majored in..."
        ],
        sampleHighBand: "My name is Dat, and I'm currently working as a software developer. I was originally born and raised in Central Vietnam, but I have been based in Ho Chi Minh City for the past five years. Academically, I graduated with a degree in Computer Science, and I am deeply passionate about building edtech solutions."
      },
      {
        question: "Where do you live now, and what do you like about it?",
        description: "current location → feeling/feature → reason",
        ideaFormula: ["Địa điểm hiện tại (Location)", "Đặc điểm nổi bật (Feature)", "Lý do yêu thích (Reason)"],
        bulletPoints: [
          "Nêu địa điểm hiện tại bạn đang sinh sống.",
          "Mô tả cảm nhận hoặc đặc điểm của nơi đó (e.g., bustling atmosphere, peaceful nature, culinary delights).",
          "Sử dụng từ nối chỉ nguyên nhân kết quả (e.g., offers abundant career prospects, friendly community)."
        ],
        starters: [
          "I am currently based in...",
          "What I love most about this place is...",
          "It's really convenient and vibrant because..."
        ],
        sampleHighBand: "At the moment, I'm living in a vibrant residential district of Ho Chi Minh City. What appeals to me most is the dynamic energy and the incredible street food culture. Moreover, it offers tremendous career opportunities in the technology sector."
      },
      {
        question: "What are your goals for the next few years?",
        description: "career goal → personal goal → reason",
        ideaFormula: ["Mục tiêu sự nghiệp (Career Goal)", "Mục tiêu cá nhân (Personal Goal)", "Lý do vì sao quan trọng (Reason)"],
        bulletPoints: [
          "Nêu mục tiêu sự nghiệp trong 3-5 năm tới (e.g., become a senior lead, expand business).",
          "Nêu mục tiêu cá nhân hoặc phát triển bản thân (e.g., master English fluency, travel abroad).",
          "Giải thích ý nghĩa của các mục tiêu đó đối với bạn."
        ],
        starters: [
          "In the next few years, I hope to...",
          "On a personal level, I'm aiming to...",
          "Achieving these aspirations will enable me to..."
        ],
        sampleHighBand: "Over the next three years, I aspire to step into a technical leadership position in my company. On a personal level, achieving professional fluency in English is my top priority, as it will allow me to collaborate seamlessly with international teams and broaden my horizon."
      }
    ]
  },
  {
    day: 3,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "My Daily Routine",
    subtitle: "Học từ vựng về hành trình buổi sáng, thói quen làm việc và lịch trình sinh hoạt mỗi ngày.",
    category: "Thói quen hàng ngày",
    icon: "Clock",
    accentColor: "emerald",
    grammarFocus: "Trạng từ chỉ tần suất (always, usually, occasionally) & Cụm liên kết thời gian (After waking up, Prior to...).",
    keywords: [
      { word: "wake up early/late", meaning: "thức dậy sớm/muộn", example: "I always wake up early to prepare for my busy daily schedule." },
      { word: "hit the snooze button", meaning: "nhấn nút báo lại (để ngủ tiếp)", example: "I admit I often hit the snooze button once or twice on cold mornings." },
      { word: "get ready", meaning: "chuẩn bị cá nhân (vệ sinh, trang phục)", example: "It takes me about 30 minutes to get ready every morning." },
      { word: "daily commute", meaning: "quãng đường đi làm hàng ngày", example: "My daily commute to the office takes roughly 40 minutes by motorbike." },
      { word: "productive morning", meaning: "buổi sáng làm việc hiệu quả", example: "I feel I have a productive morning if I complete my highest-priority tasks before noon." },
      { word: "kick-start the day", meaning: "khởi động ngày mới đầy năng lượng", example: "A fresh cup of black coffee is essential for me to kick-start the day." },
      { word: "sleep in", meaning: "ngủ nướng (dậy trễ hơn thường lệ)", example: "I love to sleep in on Sunday mornings to recharge my batteries." }
    ],
    questions: [
      {
        question: "What time do you usually wake up on a normal day?",
        description: "wake-up time → reason → weekend difference",
        ideaFormula: ["Giờ thức dậy (Wake-up time)", "Lý do thức dậy giờ đó (Reason)", "Sự khác biệt ngày cuối tuần (Weekend)"],
        bulletPoints: [
          "Bắt đầu bằng giờ giấc cụ thể vào các ngày trong tuần (e.g., 6:00 AM or 6:30 AM).",
          "Giải thích lý do cần dậy giờ đó (e.g., to beat traffic, exercise, prepare a healthy breakfast).",
          "So sánh với thói quen ngày thứ Bảy hoặc Chủ Nhật (e.g., sleep in until 8:30 AM)."
        ],
        starters: [
          "On typical weekdays, I usually wake up around...",
          "I try to stick to this schedule because...",
          "However, when the weekend rolls around, I..."
        ],
        sampleHighBand: "On typical weekdays, I usually rise around 6:30 AM. I prefer waking up early because it gives me quiet time to organize my tasks and avoid the morning rush hour. However, on Sundays, I permit myself to sleep in until 8:30 AM to fully recharge."
      },
      {
        question: "What does your morning routine look like?",
        description: "wake up → hygiene/exercise → breakfast → commute → work",
        ideaFormula: ["Thức dậy (Wake up)", "Chăm sóc bản thân & Ăn sáng (Hygiene/Breakfast)", "Di chuyển & Bắt đầu việc (Commute/Work)"],
        bulletPoints: [
          "Mô tả cảm giác chung về routine của bạn (e.g., structured, peaceful, or fast-paced).",
          "Kể tuần tự các hoạt động: rửa mặt, tập thể dục nhẹ, thưởng thức bữa sáng.",
          "Nêu cách bạn di chuyển đến nơi làm việc hoặc bàn học."
        ],
        starters: [
          "My morning routine is pretty structured...",
          "Immediately after waking up, the first thing I do is...",
          "After that, I have a quick breakfast before heading to..."
        ],
        sampleHighBand: "My morning routine is fairly streamlined. After getting out of bed, I hydrate with warm lemon water and do light stretching. Then, I prepare a nutritious breakfast with eggs and black coffee. By 8:00 AM, I hop on my motorbike for a 25-minute commute to the office."
      },
      {
        question: "Do you follow a fixed morning schedule or a flexible one? Why?",
        description: "fixed OR flexible → reason → personal benefit",
        ideaFormula: ["Lựa chọn cố định hay linh hoạt (Choice)", "Lý do cốt lõi (Reason)", "Lợi ích mang lại (Benefit)"],
        bulletPoints: [
          "Khẳng định rõ ràng bạn thiên về lịch cố định (fixed) hay linh hoạt (flexible).",
          "Giải thích tại sao phong cách đó phù hợp với công việc và tính cách của bạn.",
          "Hậu quả nếu bạn không tuân thủ kế hoạch đó (e.g., feel disorganized, miss deadlines)."
        ],
        starters: [
          "I definitely lean towards a fixed / flexible schedule...",
          "The primary reason is that...",
          "Without this structure, I would likely..."
        ],
        sampleHighBand: "I definitely prefer a fixed morning routine. Having a predictable structure eliminates decision fatigue early in the morning and ensures that I start the day with high momentum. Without it, I would probably waste time scrolling through my smartphone."
      }
    ]
  },
  {
    day: 4,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Describing Your Hometown",
    subtitle: "Học từ vựng về quê hương, môi trường sống, ẩm thực đặc trưng và nhịp sống địa phương.",
    category: "Quê hương & Địa lý",
    icon: "MapPin",
    accentColor: "emerald",
    grammarFocus: "Mệnh đề quan hệ (which is located in..., known for...) & Giới từ chỉ vị trí.",
    keywords: [
      { word: "coastal/mountainous town", meaning: "thị trấn ven biển / vùng núi", example: "I grew up in a charming coastal town known for its picturesque beaches." },
      { word: "bustling city", meaning: "thành phố nhộn nhịp, sôi động", example: "It transformed from a sleepy village into a bustling commercial city." },
      { word: "friendly neighborhood", meaning: "khu phố thân thiện", example: "My neighborhood is very tight-knit and people always support each other." },
      { word: "local specialties", meaning: "đặc sản địa phương", example: "Fresh seafood and savory pancakes are two famous local specialties." },
      { word: "cost of living", meaning: "chi phí sinh hoạt", example: "The cost of living in my hometown is remarkably affordable compared to big metropolises." },
      { word: "peaceful atmosphere", meaning: "bầu không khí thanh bình", example: "I miss the peaceful atmosphere and clean fresh air of my countryside home." },
      { word: "tourist attractions", meaning: "điểm thu hút khách du lịch", example: "The ancient pagoda is one of the most prominent tourist attractions." }
    ],
    questions: [
      {
        question: "Where is your hometown located?",
        description: "location → size → main feature",
        ideaFormula: ["Vị trí địa lý (Location)", "Quy mô & Cảnh quan (Size)", "Đặc trưng nổi bật nhất (Main feature)"],
        bulletPoints: [
          "Vị trí cụ thể (e.g., Central coast, Northern highlands, southern delta).",
          "Mô tả quy mô hoặc mật độ (e.g., cozy small town, thriving provincial hub).",
          "Cảnh quan ấn tượng (e.g., surrounded by rolling hills, bordered by ocean waves)."
        ],
        starters: [
          "My hometown is located in...",
          "It's a charming town nestled between...",
          "What makes its geography unique is..."
        ],
        sampleHighBand: "My hometown is situated along the central coast of Vietnam, roughly 100 kilometers south of Da Nang. It is a peaceful coastal town blessed with pristine sandy beaches and lush mountain ranges in the backdrop."
      },
      {
        question: "What do you like or dislike about the place you live?",
        description: "good features → bad features → effect on daily life",
        ideaFormula: ["Điểm bạn yêu thích (Pros)", "Điểm chưa hài lòng (Cons)", "Ảnh hưởng đến cuộc sống (Impact)"],
        bulletPoints: [
          "Điểm thích: ẩm thực phong phú, con người hiền hòa, chi phí hợp lý.",
          "Điểm không thích: kẹt xe giờ cao điểm, thời tiết mùa hè quá nóng, ít trung tâm giải trí.",
          "Kết luận tác động tổng thể đến trải nghiệm của bạn."
        ],
        starters: [
          "What I appreciate most about my city is...",
          "On the flip side, one major drawback is...",
          "Overall, despite this inconvenience, I feel..."
        ],
        sampleHighBand: "What I cherish most is the warm hospitality of the locals and the unbelievably fresh cuisine. On the downside, public transit options are quite scarce, forcing everyone to rely on personal motorbikes, which can become troublesome during heavy downpours."
      },
      {
        question: "Would you like to move back to your hometown in the future? Why or why not?",
        description: "yes/no → reason → future plan",
        ideaFormula: ["Khẳng định quan điểm (Yes/No)", "Lý do vì sao (Reason)", "Dự định tương lai (Future plan)"],
        bulletPoints: [
          "Chọn có hoặc không và mức độ chắc chắn.",
          "Lý do: cơ hội nghề nghiệp, sự bình yên của gia đình, mong muốn cống hiến.",
          "Giai đoạn dự kiến trong cuộc đời (e.g., after retirement, in 10 years)."
        ],
        starters: [
          "I would definitely love to return once...",
          "To be candid, I am still on the fence because...",
          "In the long run, my ultimate aspiration is to..."
        ],
        sampleHighBand: "I certainly envision moving back eventually. While big cities are ideal for career acceleration in my twenties and thirties, the slow pace and clean air of my hometown represent the ideal sanctuary for raising a family or enjoying retirement."
      }
    ]
  },
  {
    day: 5,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Talking About Your Work & Jobs",
    subtitle: "Học từ vựng về công việc, môi trường làm việc, trách nhiệm nghề nghiệp và cân bằng cuộc sống.",
    category: "Công việc & Nghề nghiệp",
    icon: "Briefcase",
    accentColor: "emerald",
    grammarFocus: "Collocations liên quan đến công việc (meet deadlines, handle workload) & Cụm từ chỉ mục đích.",
    keywords: [
      { word: "career path", meaning: "con đường sự nghiệp", example: "I am actively building a fulfilling career path in digital marketing." },
      { word: "heavy workload", meaning: "khối lượng công việc lớn", example: "I often manage a heavy workload near quarterly reporting deadlines." },
      { word: "work-life balance", meaning: "cân bằng công việc và cuộc sống", example: "Achieving a sustainable work-life balance prevents emotional burnout." },
      { word: "supportive coworker", meaning: "đồng nghiệp luôn hỗ trợ", example: "Having supportive coworkers makes overcoming challenging projects easier." },
      { word: "job satisfaction", meaning: "sự hài lòng trong công việc", example: "To me, genuine job satisfaction matters far more than just financial compensation." },
      { word: "high-pressure environment", meaning: "môi trường áp lực cao", example: "Working in a high-pressure environment sharpened my problem-solving reflexes." },
      { word: "entry-level position", meaning: "vị trí khởi điểm", example: "Starting at an entry-level position taught me foundational industry fundamentals." }
    ],
    questions: [
      {
        question: "What do you do for a living?",
        description: "job title/field → primary responsibilities → what you enjoy",
        ideaFormula: ["Chức danh & Lĩnh vực (Title/Field)", "Nhiệm vụ chính yếu (Responsibilities)", "Điểm bạn yêu thích nhất (Enjoyment)"],
        bulletPoints: [
          "Giới thiệu vị trí và lĩnh vực hiện tại (e.g., software developer, educator, content creator).",
          "Nêu ngắn gọn 2 trách nhiệm cốt lõi (e.g., developing user interfaces, managing client relationships).",
          "Nói về cảm xúc hoặc động lực khi làm công việc này."
        ],
        starters: [
          "I currently work as a... in the... industry.",
          "My day-to-day responsibilities revolve around...",
          "What I find most rewarding about this role is..."
        ],
        sampleHighBand: "I currently work as a frontend software engineer in the fintech sector. My primary duties revolve around building intuitive web applications and optimizing user experiences. What excites me most is transforming complex backend data into elegant, accessible interfaces."
      },
      {
        question: "Do you prefer working alone or working in a team? Why?",
        description: "choice → reason 1 → reason 2 / balance",
        ideaFormula: ["Lựa chọn ưu tiên (Preference)", "Lợi thế làm việc độc lập / nhóm (Reason)", "Cách cân bằng lý tưởng (Balance)"],
        bulletPoints: [
          "Chọn làm việc độc lập (autonomy, deep focus) hoặc theo nhóm (synergy, diverse ideas).",
          "Nêu lý do vì sao cách này nâng cao hiệu suất của bạn.",
          "Thừa nhận vai trò của hình thức còn lại để tạo cái nhìn đa chiều."
        ],
        starters: [
          "If I had to choose, I would say I thrive when...",
          "Teamwork offers invaluable benefits because...",
          "Ideally, I believe the best outcomes emerge from a blend of..."
        ],
        sampleHighBand: "While I value autonomous focus time for deep programming tasks, I generally lean towards collaborative teamwork. Brainstorming with cross-functional peers brings diverse perspectives and helps catch potential pitfalls that an individual might overlook."
      },
      {
        question: "How important is money to you when choosing a job?",
        description: "importance of salary → other vital factors → balanced view",
        ideaFormula: ["Tầm quan trọng của lương (Salary role)", "Các yếu tố quan trọng khác (Other factors)", "Góc nhìn cân bằng (Balanced outlook)"],
        bulletPoints: [
          "Thừa nhận mức lương là nền tảng bảo đảm cuộc sống cơ bản.",
          "Nêu các yếu tố phi tài chính: môi trường làm việc, cơ hội học hỏi, sự tôn trọng.",
          "Kết luận về định hướng cá nhân của bạn."
        ],
        starters: [
          "Salary is undoubtedly a crucial consideration, but...",
          "Equally vital to me are factors like...",
          "In the long run, I prioritize career growth and..."
        ],
        sampleHighBand: "While a competitive compensation package is essential for financial stability, it is certainly not the sole deciding factor for me. I place equal emphasis on company culture, continuous learning opportunities, and maintaining a healthy work-life harmony."
      }
    ]
  },
  {
    day: 6,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Talking About Hobbies & Interests",
    subtitle: "Học từ vựng về sở thích, hoạt động giải trí, cách thư giãn và tái tạo năng lượng sau giờ làm.",
    category: "Sở thích & Đời sống",
    icon: "Heart",
    accentColor: "emerald",
    grammarFocus: "Cụm từ chỉ sở thích: be passionate about / be keen on / unwind by + V-ing.",
    keywords: [
      { word: "leisure time / free time", meaning: "thời gian rảnh rỗi", example: "During my leisure time, I immerse myself in reading nonfiction books." },
      { word: "pursue a hobby", meaning: "theo đuổi một đam mê/sở thích", example: "Pursuing a creative hobby helps keep my mind sharp and imaginative." },
      { word: "unwind after a long day", meaning: "thư giãn sau ngày dài", example: "Listening to gentle acoustic melodies helps me unwind after a long day at the desk." },
      { word: "recharge my batteries", meaning: "nạp lại năng lượng", example: "Spending a weekend hiking in nature is my favorite way to recharge my batteries." },
      { word: "be passionate about", meaning: "cực kỳ đam mê về", example: "I am passionate about street photography and capturing everyday human emotions." },
      { word: "take up a new hobby", meaning: "bắt đầu một sở thích mới", example: "I recently took up playing the guitar during the summer break." },
      { word: "outdoor activities", meaning: "hoạt động ngoài trời", example: "Outdoor activities like cycling keep me both physically and mentally resilient." }
    ],
    questions: [
      {
        question: "What is your favorite hobby, and how long have you been doing it?",
        description: "name of hobby → duration/frequency → what you enjoy most",
        ideaFormula: ["Tên sở thích (Hobby)", "Thời gian theo đuổi (Duration/Frequency)", "Điều bạn thích nhất (Best feature)"],
        bulletPoints: [
          "Nêu rõ sở thích yêu thích nhất (e.g., reading books, playing an instrument, photography).",
          "Nói về khoảng thời gian bạn đã duy trì sở thích này (e.g., for the past three years).",
          "Cảm giác bước vào trạng thái dòng chảy (flow state) hoặc sự bình yên nó mang lại."
        ],
        starters: [
          "My all-time favorite leisure activity is...",
          "I have been dedicated to this hobby for roughly...",
          "What captivates me most about it is..."
        ],
        sampleHighBand: "My absolute favorite hobby is landscape photography, which I have actively pursued for over four years. Whenever I am behind the lens, I enter a state of flow where all daily stress evaporates, allowing me to appreciate subtle nuances of light and shadow."
      },
      {
        question: "Do you think it is important for everyone to have a hobby? Why?",
        description: "importance level → mental/physical benefit → real-life impact",
        ideaFormula: ["Mức độ quan trọng (Importance)", "Lợi ích tinh thần & thể chất (Benefits)", "Ảnh hưởng thực tế (Impact)"],
        bulletPoints: [
          "Khẳng định vai trò thiết yếu của sở thích trong cuộc sống hiện đại nhiều áp lực.",
          "Lợi ích: giải tỏa căng thẳng (relieve stress), ngăn ngừa kiệt sức (prevent burnout).",
          "Giúp mở rộng vòng kết nối xã hội và nâng cao năng lực sáng tạo."
        ],
        starters: [
          "Without a shadow of a doubt, having a hobby is crucial because...",
          "In today's fast-paced society, hobbies act as a buffer against...",
          "They provide an invaluable creative outlet that..."
        ],
        sampleHighBand: "Without a doubt, having a personal hobby is indispensable in today's demanding society. Engaging in activities you genuinely love serves as a natural counterbalance to corporate pressure, replenishes emotional energy, and preserves one's sense of curiosity."
      }
    ]
  },
  {
    day: 7,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Describing a Favorite Meal or Food",
    subtitle: "Học từ vựng về ẩm thực, hương vị món ăn, thói quen ăn uống lành mạnh và trải nghiệm ăn ngoài.",
    category: "Ẩm thực & Dinh dưỡng",
    icon: "Utensils",
    accentColor: "emerald",
    grammarFocus: "Tính từ miêu tả hương vị (savory, spicy, aromatic) & Cấu trúc so sánh hơn/nhất.",
    keywords: [
      { word: "Vietnamese cuisine", meaning: "ẩm thực Việt Nam", example: "Vietnamese cuisine is universally celebrated for its harmonious balance of fresh herbs." },
      { word: "flavorful and aromatic", meaning: "đậm đà và dậy mùi thơm", example: "The broth was extraordinarily flavorful and aromatic." },
      { word: "signature dish", meaning: "món ăn đặc trưng/linh hồn", example: "Pho is rightfully regarded as the signature dish of our national gastronomy." },
      { word: "balanced diet", meaning: "chế độ dinh dưỡng cân bằng", example: "I make a conscious effort to maintain a balanced diet rich in leafy greens and lean protein." },
      { word: "home-cooked meal", meaning: "bữa cơm gia đình ấm cúng", example: "After a grueling business trip, nothing beats a warm, home-cooked meal." },
      { word: "street food culture", meaning: "văn hóa ẩm thực đường phố", example: "Our vibrant street food culture attracts culinary explorers from across the globe." },
      { word: "eat out vs. dine in", meaning: "ăn ngoài quán vs. ăn tại nhà", example: "While eating out is convenient, dining in ensures total control over ingredients." }
    ],
    questions: [
      {
        question: "What kind of food do you usually enjoy eating?",
        description: "preferred food type → specific example → reason (taste/health)",
        ideaFormula: ["Loại đồ ăn ưa chuộng (Food type)", "Món ăn ví dụ cụ thể (Specific dish)", "Lý do vì hương vị hay sức khỏe (Reason)"],
        bulletPoints: [
          "Nêu thể loại món ăn bạn thích (e.g., traditional home-cooked dishes, spicy noodles, seafood).",
          "Miêu tả một món tiêu biểu với hương vị đặc trưng.",
          "Giải thích lý do: ngon miệng, giàu dinh dưỡng, gợi nhớ kỷ niệm tuổi thơ."
        ],
        starters: [
          "I am particularly partial to...",
          "A prime example of this would be...",
          "I find it irresistible mainly because..."
        ],
        sampleHighBand: "I have always been deeply fond of traditional Vietnamese noodle soups, particularly Bun Bo Hue. Its broth combines lemongrass, spicy chili oil, and tender beef, creating an explosion of authentic flavors that is both comforting and revitalizing."
      },
      {
        question: "Do you prefer eating at home or eating out? Why?",
        description: "preference → benefits of the choice → comparison",
        ideaFormula: ["Sở thích ăn uống (Preference)", "Lợi ích nổi trội (Key benefits)", "So sánh thực tế (Comparison)"],
        bulletPoints: [
          "Khẳng định bạn thích tự nấu ở nhà hay đi ăn tiệm.",
          "Lợi ích của ăn ở nhà: sạch sẽ, tiết kiệm, ấm cúng bên người thân.",
          "Ưu điểm của ăn ngoài: tiện lợi, nhanh chóng, thưởng thức nhiều món mới."
        ],
        starters: [
          "Given the choice, I firmly lean towards...",
          "Preparing meals at home enables me to...",
          "Although dining out offers novelty, home cooking wins because..."
        ],
        sampleHighBand: "Given the choice, I definitely favor home-cooked meals during regular weekdays. Cooking at home affords me full control over nutritional balance, sodium levels, and ingredient freshness, which is paramount for long-term health."
      }
    ]
  },
  {
    day: 8,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Sharing a Memorable Experience",
    subtitle: "Học từ vựng về việc kể lại một kỷ niệm khó quên, cảm xúc cá nhân và bài học rút ra từ quá khứ.",
    category: "Kỷ niệm & Kể chuyện",
    icon: "Compass",
    accentColor: "emerald",
    grammarFocus: "Thì quá khứ đơn (Past Simple) & Quá khứ tiếp diễn (Past Continuous) khi kể chuyện.",
    keywords: [
      { word: "memorable experience", meaning: "trải nghiệm đáng nhớ", example: "Embarking on my first solo backpacking trip was an unforgettable memorable experience." },
      { word: "step out of my comfort zone", meaning: "bước ra khỏi vùng an toàn", example: "Moving abroad compelled me to step completely out of my comfort zone." },
      { word: "once-in-a-lifetime", meaning: "trải nghiệm nghìn năm có một", example: "Witnessing the northern lights was truly a once-in-a-lifetime spectacle." },
      { word: "learn a valuable lesson", meaning: "rút ra bài học quý giá", example: "That early failure taught me an enduring valuable lesson about resilience." },
      { word: "emotional and meaningful", meaning: "giàu cảm xúc và đầy ý nghĩa", example: "The graduation ceremony was emotional and profoundly meaningful to my parents." },
      { word: "look back on with pride", meaning: "nhìn lại với niềm tự hào", example: "When I look back on that grueling project, I feel immense pride in our accomplishment." }
    ],
    questions: [
      {
        question: "Can you describe a memorable experience in your life?",
        description: "event → time & place → why it stands out",
        ideaFormula: ["Sự kiện đáng nhớ (Event)", "Thời gian & Địa điểm (Time/Place)", "Lý do trở nên đặc biệt (Significance)"],
        bulletPoints: [
          "Nêu tên sự kiện (e.g., first solo trip, graduation day, landing your first job).",
          "Thời điểm và bối cảnh diễn ra (e.g., three years ago in a foreign country).",
          "Khoảnh khắc biến cố hoặc cảm xúc cao trào đã thay đổi góc nhìn của bạn."
        ],
        starters: [
          "One of the most memorable milestones in my life was...",
          "It transpired back when I was...",
          "What etched this experience so deeply into my memory was..."
        ],
        sampleHighBand: "One of the most indelible memories in my life was undertaking a solo motorcycle journey through the northern mountains of Ha Giang three years ago. Riding along narrow cliffside passes forced me out of my comfort zone and endowed me with unprecedented self-reliance."
      },
      {
        question: "What challenges did you face, and what lesson did you learn?",
        description: "challenge encountered → coping strategy → life lesson",
        ideaFormula: ["Khó khăn thử thách (Challenge)", "Cách bạn vượt qua (Resolution)", "Bài học cuộc sống (Takeaway)"],
        bulletPoints: [
          "Nêu trở ngại: hỏng xe giữa đường đèo, rào cản ngôn ngữ, áp lực tinh thần.",
          "Cách bạn giữ bình tĩnh và tìm kiếm sự giúp đỡ từ người dân địa phương.",
          "Bài học về sự kiên định, lòng tốt giữa con người với nhau."
        ],
        starters: [
          "During that journey, the biggest hurdle I encountered was...",
          "In order to overcome this predicament, I had to...",
          "The profound takeaway that stays with me to this day is..."
        ],
        sampleHighBand: "The steepest challenge occurred when my tire blew out in a remote pass with no phone reception. I had to stay composed until a hospitable local villager stopped and helped me patch the tire. That incident taught me that when you step forward with courage, kindness always reveals itself."
      }
    ]
  },
  {
    day: 9,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Talking About a Favorite Book, Movie, or Song",
    subtitle: "Học từ vựng về phim ảnh, văn học, âm nhạc và cách diễn đạt cảm xúc chạm tới trái tim người nghe.",
    category: "Văn hóa Nghệ thuật",
    icon: "Film",
    accentColor: "emerald",
    grammarFocus: "Cấu trúc bình luận nghệ thuật: leave a deep impression on / resonate with / be praised for.",
    keywords: [
      { word: "favorite genre", meaning: "thể loại ưa thích", example: "Science fiction and psychological thrillers are my favorite genres." },
      { word: "main character / protagonist", meaning: "nhân vật chính", example: "The protagonist displays extraordinary courage in the face of adversity." },
      { word: "touching plotline", meaning: "cốt truyện cảm động, sâu sắc", example: "The film features a touching plotline centered on unconditional familial love." },
      { word: "heartfelt lyrics", meaning: "ca từ sâu lắng, chân thành", example: "The heartfelt lyrics of this ballad resonate deeply with listeners." },
      { word: "emotionally moving", meaning: "chạm đến cảm xúc, xúc động", example: "The climactic ending scene was so emotionally moving that it brought tears to my eyes." },
      { word: "leave a lasting impression", meaning: "để lại ấn tượng dài lâu", example: "This book left an enduring, lasting impression on my personal worldview." }
    ],
    questions: [
      {
        question: "What is your favorite book, movie, or song, and why do you like it?",
        description: "title & genre → core plot/theme → personal emotional impact",
        ideaFormula: ["Tên tác phẩm & Thể loại (Title/Genre)", "Nội dung & Thông điệp chính (Theme)", "Tác động cảm xúc cá nhân (Impact)"],
        bulletPoints: [
          "Nêu tên tác phẩm cụ thể và thể loại của nó.",
          "Tóm tắt 1-2 câu về thông điệp trung tâm (e.g., perseverance, friendship, pursuing dreams).",
          "Lý do tác phẩm đó truyền cảm hứng sâu sắc cho bạn mỗi khi xem lại."
        ],
        starters: [
          "One piece of art that holds a special place in my heart is...",
          "The narrative revolves around...",
          "What resonates with me most profoundly is..."
        ],
        sampleHighBand: "A movie that has left an indelible mark on me is 'The Pursuit of Happyness', starring Will Smith. It chronicles the relentless struggle of a father overcoming homelessness to build a better future for his son. It never fails to rekindle my inner drive during demanding times."
      },
      {
        question: "Do you recommend it to others? Who should experience it?",
        description: "recommendation → target audience → reason why they will benefit",
        ideaFormula: ["Khẳng định khuyên xem (Recommendation)", "Đối tượng phù hợp nhất (Target audience)", "Lợi ích người xem nhận được (Benefits)"],
        bulletPoints: [
          "Khuyên nhiệt tình (e.g., I would recommend it in a heartbeat).",
          "Chỉ ra nhóm khán giả phù hợp: người đang gặp bế tắc, sinh viên mới ra trường.",
          "Lý do: mang lại niềm tin và góc nhìn tích cực vào cuộc sống."
        ],
        starters: [
          "I would wholeheartedly recommend this masterpiece to...",
          "It is particularly suitable for individuals who are...",
          "Watching it will undoubtedly instill..."
        ],
        sampleHighBand: "I would recommend this cinematic masterpiece without hesitation, particularly to anyone currently navigating career uncertainties or feeling disheartened. Its poignant message proves that resilience and integrity can triumph over any circumstance."
      }
    ]
  },
  {
    day: 10,
    stage: 1,
    stageName: "Giai đoạn 1: Cơ bản và hằng ngày",
    title: "Motivation & Discipline",
    subtitle: "Học từ vựng về tính kỷ luật bản thân, thói quen kiên trì và bí quyết vượt qua giai đoạn chán nản.",
    category: "Kỷ luật & Thành công",
    icon: "Flame",
    accentColor: "emerald",
    grammarFocus: "Danh ngôn: Motivation gets you started. Consistency and discipline keep you going.",
    keywords: [
      { word: "self-discipline", meaning: "tính tự kỷ luật bản thân", example: "Self-discipline is far more dependable than fleeting motivation." },
      { word: "stay consistent", meaning: "duy trì tính đều đặn, liên tục", example: "If you stay consistent for 30 days, positive habits become second nature." },
      { word: "lose motivation", meaning: "mất đi ngọn lửa động lực", example: "It is completely normal to lose motivation when quick results are not immediately visible." },
      { word: "build sustainable habits", meaning: "xây dựng thói quen bền vững", example: "Small daily actions compound to build sustainable lifelong habits." },
      { word: "push through discomfort", meaning: "vượt qua cảm giác khó chịu/lười biếng", example: "True growth happens when you push through mental discomfort and practice anyway." },
      { word: "long-term commitment", meaning: "sự cam kết lâu dài", example: "Mastering English fluency requires an unwavering long-term commitment." }
    ],
    questions: [
      {
        question: "What motivates you to keep learning English when you feel tired?",
        description: "source of motivation → mental trigger → ultimate vision",
        ideaFormula: ["Nguồn động lực cốt lõi (Source)", "Cách tự nhắc nhở bản thân (Mental trigger)", "Tầm nhìn thành công (Vision)"],
        bulletPoints: [
          "Nêu nguyên nhân sâu xa nhất khiến bạn bắt đầu học tiếng Anh.",
          "Mô tả cách bạn vượt qua những ngày mệt mỏi (e.g., nhớ lại mục tiêu tương lai, nghe podcast ngắn).",
          "Tự nhủ rằng sự tiến bộ từng bước nhỏ sẽ tạo nên sự bứt phá lớn."
        ],
        starters: [
          "Whenever fatigue sets in, what fuels my determination is...",
          "I remind myself of my ultimate aspiration to...",
          "Even on low-energy days, I commit to at least..."
        ],
        sampleHighBand: "Whenever exhaustion tempts me to skip practice, I remind myself of why I embarked on this journey: to break professional barriers and access global opportunities. Keeping this long-term vision vividly in mind helps me conquer temporary lethargy."
      },
      {
        question: "Do you believe motivation or discipline is more vital for long-term success?",
        description: "comparison → why discipline wins → practical example",
        ideaFormula: ["So sánh đối trọng (Comparison)", "Vì sao kỷ luật vượt trội (Discipline's superiority)", "Minh chứng thực tế (Proof)"],
        bulletPoints: [
          "Khẳng định động lực chỉ là ngòi nổ ban đầu, còn kỷ luật mới là động cơ đưa ta đến đích.",
          "Lý do: cảm xúc lên xuống thất thường, trong khi thói quen kỷ luật vận hành ngay cả khi không có cảm hứng.",
          "Ví dụ về thói quen luyện nói 15 phút mỗi ngày dù trời mưa hay mệt mỏi."
        ],
        starters: [
          "While motivation is great for initiating action, I firmly believe discipline is...",
          "Motivation is inherently volatile, whereas discipline represents...",
          "A classic example is daily speaking practice:..."
        ],
        sampleHighBand: "While motivation provides the initial spark, discipline is undeniably the true engine of lasting progress. Motivation is notoriously fickle; discipline, however, ensures that you show up and put in the deliberate practice regardless of mood or convenience."
      }
    ]
  },

  // ==================== GIAI ĐOẠN 2: PHÁT TRIỂN Ý TƯỞNG VÀ THẢO LUẬN (DAY 11 - DAY 20) ====================
  {
    day: 11,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Exploring Technology in Daily Life",
    subtitle: "Học từ vựng và cách nói về công nghệ số trong đời sống, ưu điểm và nguy cơ xao nhãng.",
    category: "Công nghệ số",
    icon: "Smartphone",
    accentColor: "blue",
    grammarFocus: "Mệnh đề nhượng bộ: Although / While technology boosts efficiency, it can also lead to...",
    keywords: [
      { word: "smart devices", meaning: "thiết bị thông minh", example: "Smart devices have become indispensable extensions of our daily cognition." },
      { word: "digital tools", meaning: "các công cụ kỹ thuật số", example: "Modern professionals leverage digital tools to automate repetitive tasks." },
      { word: "boost productivity", meaning: "tăng tốc hiệu suất làm việc", example: "Cloud-based collaboration platforms drastically boost team productivity." },
      { word: "source of distraction", meaning: "nguồn cơn gây xao nhãng", example: "Constant social media notifications can become a pervasive source of distraction." },
      { word: "time-saving and user-friendly", meaning: "tiết kiệm thời gian và dễ sử dụng", example: "Mobile banking applications are exceptionally time-saving and user-friendly." },
      { word: "high-tech gadgets", meaning: "thiết bị công nghệ cao", example: "He enjoys testing the latest high-tech gadgets, ranging from smartwatches to VR headsets." }
    ],
    questions: [
      {
        question: "What is the most important piece of technology you use every day?",
        description: "naming the device → key applications → subjective feeling",
        ideaFormula: ["Tên thiết bị (Device)", "Công năng sử dụng hằng ngày (Applications)", "Cảm nhận nếu thiếu nó (Feeling)"],
        bulletPoints: [
          "Nêu tên thiết bị (e.g., smartphone, laptop, tablet).",
          "Mô tả các tác vụ cốt lõi: công việc, học tập, giao tiếp gia đình, giải trí.",
          "Cảm nhận nếu phải trải qua một ngày không có thiết bị này."
        ],
        starters: [
          "The single piece of technology I rely on most heavily is...",
          "From a practical standpoint, it serves as my...",
          "Quite frankly, navigating modern life without it would be..."
        ],
        sampleHighBand: "Without a doubt, my laptop is the cornerstone of my daily existence. Beyond being my primary workstation for coding, it doubles as my digital classroom and communication portal. Managing professional responsibilities without it would be nearly impossible."
      },
      {
        question: "Do you think people rely too much on smart devices nowadays?",
        description: "affirmation → positive convenience vs. negative addiction → solution",
        ideaFormula: ["Nhận định thực trạng (Affirmation)", "Mặt lợi đối chiếu mặt hại (Pros vs Cons)", "Giải pháp cân bằng (Digital detox)"],
        bulletPoints: [
          "Đồng ý rằng sự phụ thuộc đang ở mức báo động.",
          "Mặt lợi: tra cứu thông tin nhanh, thanh toán tiện lợi.",
          "Mặt hại: giảm khả năng tập trung sâu, suy giảm giao tiếp mặt đối mặt.",
          "Đề xuất thói quen cai nghiện số (digital detox)."
        ],
        starters: [
          "It is undeniable that society has become overly dependent on...",
          "While these gadgets offer unprecedented convenience, the downside is...",
          "To mitigate this issue, practicing intentional digital detox is..."
        ],
        sampleHighBand: "It is an undeniable reality that modern society exhibits an unhealthy dependency on smart devices. While instantaneous connectivity enhances productivity, excessive screen time corrodes deep concentration and interpersonal intimacy. Practicing intentional digital detox has become more urgent than ever."
      }
    ]
  },
  {
    day: 12,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Discussing Money Habits and Banking",
    subtitle: "Học từ vựng về thói quen chi tiêu, quản lý ngân sách, tiết kiệm và dịch vụ ngân hàng trực tuyến.",
    category: "Tài chính cá nhân",
    icon: "CreditCard",
    accentColor: "blue",
    grammarFocus: "Cấu trúc điều kiện loại 1 & Collocations tài chính: stick to a budget / save for a rainy day.",
    keywords: [
      { word: "monthly budget", meaning: "ngân sách chi tiêu hàng tháng", example: "Crafting a disciplined monthly budget prevents impulse buying." },
      { word: "save for a rainy day", meaning: "tiết kiệm phòng khi khó khăn", example: "It is financially prudent to save at least 20% of your earnings for a rainy day." },
      { word: "track expenses", meaning: "ghi chép theo dõi chi tiêu", example: "I utilize a mobile ledger to track every micro-expense rigorously." },
      { word: "online banking & cashless payments", meaning: "ngân hàng số & thanh toán không tiền mặt", example: "Cashless payments via QR codes have revolutionized domestic commerce." },
      { word: "financial goals", meaning: "các mục tiêu tài chính", example: "Achieving homeownership before thirty remains one of my primary financial goals." },
      { word: "waste money on trivial items", meaning: "lãng phí tiền vào đồ vô bổ", example: "I try to eliminate spending on trivial items that provide fleeting satisfaction." }
    ],
    questions: [
      {
        question: "Are you a person who likes to save money or spend it?",
        description: "saver or spender → philosophical reason → real-world habit",
        ideaFormula: ["Xác định tuýp người (Saver vs Spender)", "Triết lý đằng sau (Philosophy)", "Thói quen thực tế (Habit)"],
        bulletPoints: [
          "Khẳng định bạn thuộc trường phái tiết kiệm (saver) hay thích tận hưởng (spender).",
          "Giải thích lý do: an toàn tài chính, tích lũy cho mục tiêu lớn hay ưu tiên trải nghiệm hiện tại.",
          "Thói quen cụ thể: trích quỹ tiết kiệm tự động trước khi chi tiêu."
        ],
        starters: [
          "I definitely identify as a disciplined saver...",
          "My financial philosophy centers on...",
          "As a rule of thumb, every month I ensure that..."
        ],
        sampleHighBand: "I definitely consider myself a disciplined saver. Having an adequate emergency fund provides me with emotional peace of mind and freedom of choice. As a strict rule, I automatically transfer thirty percent of my salary into an investment account before allocating any discretionary spending."
      },
      {
        question: "Do you prefer using online banking or going to a physical bank branch?",
        description: "preference → convenience & speed → rare branch visits",
        ideaFormula: ["Sự lựa chọn (Preference)", "Lợi thế vượt trội của app số (Speed/Convenience)", "Khi nào mới đến quầy (Branch usage)"],
        bulletPoints: [
          "Ưu tiên ngân hàng trực tuyến vì tiết kiệm thời gian, giao dịch 24/7.",
          "Thao tác chuyển tiền, thanh toán hóa đơn chỉ trong vài giây.",
          "Chỉ đến chi nhánh vật lý khi giải quyết các thủ tục pháp lý phức tạp."
        ],
        starters: [
          "I overwhelmingly favor online banking over visiting branches...",
          "The sheer convenience of executing transactions within seconds...",
          "The only occasion I would step foot into a physical branch is..."
        ],
        sampleHighBand: "I overwhelmingly prefer digital banking over visiting brick-and-mortar branches. The ability to transfer funds, pay utility bills, and monitor investments in seconds eliminates needless commuting. I only visit physical counters for rare, high-stakes legal procedures."
      }
    ]
  },
  {
    day: 13,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Music and Entertainment Preferences",
    subtitle: "Học từ vựng về gu âm nhạc, thói quen xem phim trực tuyến và trải nghiệm thưởng thức hòa nhạc sống.",
    category: "Âm nhạc & Giải trí",
    icon: "Music",
    accentColor: "blue",
    grammarFocus: "Thì hiện tại hoàn thành với 'ever / never' & Mẫu câu so sánh mức độ thưởng thức.",
    keywords: [
      { word: "huge fan of", meaning: "người hâm mộ cuồng nhiệt của", example: "I have always been a huge fan of acoustic and indie folk music." },
      { word: "upbeat rhythm", meaning: "nhịp điệu sôi động, vui tươi", example: "Upbeat songs with lively rhythms give me an instant burst of morning energy." },
      { word: "binge-watch TV series", meaning: "cày phim liên tục nhiều tập", example: "During rainy weekends, I love to binge-watch crime drama series on Netflix." },
      { word: "live performance / concert", meaning: "buổi biểu diễn trực tiếp / hòa nhạc", example: "Nothing matches the electrifying atmosphere of experiencing a live concert." },
      { word: "background music", meaning: "nhạc nền êm dịu khi làm việc", example: "Soft instrumental background music enhances my focus while writing code." },
      { word: "emotionally uplifting", meaning: "truyền cảm hứng tích cực", example: "Her vocal delivery is remarkably pure and emotionally uplifting." }
    ],
    questions: [
      {
        question: "What kind of music are you a huge fan of, and why?",
        description: "preferred genre → musical attributes → emotional impact",
        ideaFormula: ["Thể loại nhạc (Genre)", "Đặc trưng giai điệu & lời bài hát (Attributes)", "Tác động cảm xúc (Impact)"],
        bulletPoints: [
          "Nêu thể loại yêu thích (e.g., lo-fi, indie pop, classical, rock).",
          "Miêu tả đặc điểm: giai điệu mộc mạc, lời hát ý nghĩa, nhịp bass thư giãn.",
          "Âm nhạc giúp bạn điều chỉnh tâm trạng như thế nào sau giờ học căng thẳng."
        ],
        starters: [
          "I am an ardent aficionado of...",
          "What sets this genre apart for me is...",
          "Whenever I put on my headphones, it allows me to..."
        ],
        sampleHighBand: "I am an ardent fan of acoustic indie music. The stripped-down instrumentation and authentic, introspective lyrics create an intimate listening experience. It serves as an instant tranquilizer whenever I need mental decompression."
      },
      {
        question: "Have you ever attended a live music concert? How was it?",
        description: "event & artist → sensory atmosphere → lasting impression",
        ideaFormula: ["Sự kiện & Nghệ sĩ (Event/Artist)", "Bầu không khí trực tiếp (Atmosphere)", "Ấn tượng khó phai (Impression)"],
        bulletPoints: [
          "Kể về buổi hòa nhạc bạn đã từng tham dự (hoặc sự kiện mong muốn nếu chưa đi).",
          "Mô tả không khí: đám đông cuồng nhiệt, ánh sáng lung linh, âm thanh sống động.",
          "Cảm xúc khi được hát chung điệp khúc cùng hàng ngàn khán giả."
        ],
        starters: [
          "Last year, I had the privilege of attending...",
          "The collective energy vibrating through the arena was...",
          "Singing the chorus in unison with thousands of fellow fans felt..."
        ],
        sampleHighBand: "Last year, I had the thrilling privilege of attending an open-air concert by my favorite domestic band. The collective acoustic energy reverberating through the stadium was mesmerizing, creating a sense of unity that recorded studio tracks simply cannot replicate."
      }
    ]
  },
  {
    day: 14,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Transportation and Travel",
    subtitle: "Học từ vựng về phương tiện giao thông, tắc đường giờ cao điểm và trải nghiệm di chuyển an toàn.",
    category: "Giao thông & Di chuyển",
    icon: "Car",
    accentColor: "blue",
    grammarFocus: "Mẫu câu đề xuất giải pháp: One viable solution to alleviate congestion is to invest in...",
    keywords: [
      { word: "daily commute", meaning: "quãng đường đi lại hàng ngày", example: "My daily commute takes approximately forty-five minutes each way." },
      { word: "public transportation", meaning: "phương tiện giao thông công cộng", example: "Expanding public transportation infrastructure is essential for reducing smog." },
      { word: "rush hour congestion", meaning: "ùn tắc giao thông giờ cao điểm", example: "Rush hour congestion turns standard avenues into standstill bottlenecks." },
      { word: "get stuck in gridlock", meaning: "bị mắc kẹt trong biển xe kẹt cứng", example: "Getting stuck in gridlock during summer rains tests everyone's patience." },
      { word: "affordable bus fares", meaning: "giá vé xe buýt bình dân", example: "Subsidized, affordable bus fares encourage students to leave motorbikes at home." },
      { word: "take a detour", meaning: "đi đường vòng tránh kẹt", example: "I took a detour through quiet alleyways to bypass the main intersection." }
    ],
    questions: [
      {
        question: "How do you usually commute to work or school?",
        description: "primary transport → rationale for choosing it → duration & caveats",
        ideaFormula: ["Phương tiện chính (Transport)", "Lý do lựa chọn (Rationale)", "Thời gian & hạn chế (Duration/Caveats)"],
        bulletPoints: [
          "Nêu phương tiện bạn dùng hàng ngày (e.g., motorbike, metro, bicycle, walking).",
          "Lý do: linh hoạt, luồn lách được trong ngõ nhỏ, chi phí nhiên liệu rẻ.",
          "Thời gian di chuyển và những ngày trời mưa bất tiện."
        ],
        starters: [
          "For my daily commute, my vehicle of choice is...",
          "It affords me unparalleled flexibility because...",
          "On average, the journey takes roughly..."
        ],
        sampleHighBand: "For my routine commute, my vehicle of choice is a scooter. Given the intricate alleyway geography of our metropolis, a two-wheeler affords unparalleled agility to maneuver through bottlenecks and park effortlessly near the office."
      },
      {
        question: "What do you usually do to stay calm when trapped in traffic jams?",
        description: "coping mechanism → mental mindset → making productive use of time",
        ideaFormula: ["Cách giữ bình tĩnh (Coping mechanism)", "Tâm thế tinh thần (Mindset)", "Tận dụng thời gian (Productivity)"],
        bulletPoints: [
          "Cách giữ bình tĩnh: nghe podcast, nghe nhạc êm dịu, hít thở sâu.",
          "Chấp nhận thực tế thay vì bực dọc còi xe vô ích.",
          "Biến thời gian chết trên đường thành thời gian tiếp thu kiến thức."
        ],
        starters: [
          "Instead of succumbing to road rage, I habitually...",
          "I view these traffic delays as an unexpected window to...",
          "Practicing mindfulness behind the handlebars helps me..."
        ],
        sampleHighBand: "Instead of succumbing to frustration when gridlocked, I slip on noise-cancelling earbuds under my helmet and listen to educational podcasts. Transforming stagnant transit time into an audio learning session turns an annoyance into a constructive routine."
      }
    ]
  },
  {
    day: 15,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Education and Lifelong Learning",
    subtitle: "Học từ vựng về giáo dục chính quy, tự học suốt đời, kỹ năng mềm và kinh nghiệm thực tiễn.",
    category: "Giáo dục & Tri thức",
    icon: "GraduationCap",
    accentColor: "blue",
    grammarFocus: "Cấu trúc so sánh kép: The more we engage in lifelong learning, the more adaptable we become.",
    keywords: [
      { word: "lifelong learning", meaning: "tinh thần học tập suốt đời", example: "Embracing lifelong learning ensures our skills remain competitive in the AI era." },
      { word: "hands-on experience", meaning: "kinh nghiệm thực hành thực chiến", example: "Hands-on experience during real projects often outweighs textbook theory." },
      { word: "formal education", meaning: "giáo dục chính quy hàn lâm", example: "Formal education lays a rigorous academic foundation for analytical thinking." },
      { word: "soft skills vs hard skills", meaning: "kỹ năng mềm vs kỹ năng chuyên môn", example: "While hard skills get you hired, soft skills like empathy determine leadership potential." },
      { word: "acquire new knowledge", meaning: "tiếp thu tri thức mới", example: "Reading reputable journals is my favorite method to acquire cutting-edge knowledge." },
      { word: "self-paced study", meaning: "tự học theo tốc độ cá nhân", example: "Online learning platforms empower students with self-paced study options." }
    ],
    questions: [
      {
        question: "Which do you believe is more valuable: formal education or hands-on experience?",
        description: "comparison → merit of degrees → indispensable real-world practice → verdict",
        ideaFormula: ["So sánh tổng quan (Overview)", "Vai trò của bằng cấp (Degrees)", "Sức mạnh của thực chiến (Experience)", "Kết luận (Verdict)"],
        bulletPoints: [
          "Phân tích vai trò của trường học: cung cấp tư duy logic, phương pháp nghiên cứu chuẩn mực.",
          "Phân tích vai trò thực tế: giải quyết bài toán phát sinh, chịu trách nhiệm áp lực thật.",
          "Kết luận sự kết hợp hài hòa giữa lý thuyết và thực hành."
        ],
        starters: [
          "While university degrees provide theoretical scaffolding, I contend that...",
          "Real-world experience is irreplaceable because...",
          "Ultimately, the most formidable professionals are those who bridge..."
        ],
        sampleHighBand: "While university education provides indispensable theoretical frameworks, I firmly believe hands-on experience holds superior pragmatic value. Navigating unforeseen roadblocks and collaborating under authentic client deadlines fosters problem-solving reflexes that textbooks simply cannot simulate."
      },
      {
        question: "What soft skill are you most keen on sharpening this year?",
        description: "chosen skill → reason for selection → concrete plan of action",
        ideaFormula: ["Kỹ năng lựa chọn (Skill)", "Lý do cấp thiết (Necessity)", "Kế hoạch rèn luyện (Action plan)"],
        bulletPoints: [
          "Nêu kỹ năng mềm cụ thể: thuyết trình trước đám đông, đàm phán, quản lý thời gian.",
          "Lý do kỹ năng đó giúp bạn thăng tiến trong nghề nghiệp.",
          "Kế hoạch hành động: tham gia khóa học, thực hành nói trước gương hoặc AI."
        ],
        starters: [
          "The critical soft skill I am determined to hone is...",
          "In my current profession, mastering this capability will...",
          "To translate this goal into reality, I plan to..."
        ],
        sampleHighBand: "The capability I am most determined to refine this year is persuasive public speaking. Effective articulation of technical solutions is vital for senior roles. To cultivate this, I actively deliver project presentations and practice daily articulation drills with AI."
      }
    ]
  },
  {
    day: 16,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Art and Museums",
    subtitle: "Học từ vựng về các loại hình nghệ thuật thị giác, cảm xúc trước kiệt tác và không gian triển lãm.",
    category: "Nghệ thuật & Bảo tàng",
    icon: "Palette",
    accentColor: "blue",
    grammarFocus: "Mệnh đề bị động nâng cao: Masterpieces are curated to preserve cultural heritage.",
    keywords: [
      { word: "appreciate art", meaning: "thưởng thức và thấu hiểu nghệ thuật", example: "Visiting contemporary art galleries teaches you to appreciate diverse creative interpretations." },
      { word: "breathtaking masterpiece", meaning: "kiệt tác nghệ thuật ngoạn mục", example: "Standing in front of the historic mural was a truly breathtaking experience." },
      { word: "curate an exhibition", meaning: "giám tuyển/tổ chức triển lãm", example: "The museum curates exhibitions that bridge traditional folklore with digital mediums." },
      { word: "aesthetic value", meaning: "giá trị thẩm mỹ tinh tế", example: "Beyond aesthetic value, artwork often conveys profound social critique." },
      { word: "contemporary vs classical art", meaning: "nghệ thuật đương đại vs cổ điển", example: "I lean towards contemporary installations because they challenge conventional thought." },
      { word: "evoke strong emotions", meaning: "gợi lên cảm xúc mãnh liệt", example: "The artist's poignant color palette evokes intense melancholy and hope." }
    ],
    questions: [
      {
        question: "Do you enjoy visiting art galleries or historical museums? Why?",
        description: "frequency & attitude → sensory atmosphere → mental refreshment",
        ideaFormula: ["Tần suất & Thái độ (Attitude)", "Không gian chiêm nghiệm (Atmosphere)", "Lợi ích tâm trí (Mental reward)"],
        bulletPoints: [
          "Chia sẻ cảm xúc khi bước chân vào không gian bảo tàng/phòng tranh tĩnh lặng.",
          "Thưởng thức các góc nhìn sáng tạo, khám phá chiều sâu lịch sử văn hóa.",
          "Là chốn dừng chân bình yên để tạm gác lại nhịp sống số hối hả."
        ],
        starters: [
          "Whenever I feel overwhelmed by urban hustle, I love visiting...",
          "Walking through quiet gallery corridors provides me with...",
          "It offers a rare contemplative sanctuary where..."
        ],
        sampleHighBand: "I thoroughly relish exploring art galleries and historical museums whenever my schedule permits. The tranquil, reverent ambiance creates a rare sanctuary away from digital distractions, enabling me to immerse myself in historical narratives and aesthetic craftsmanship."
      },
      {
        question: "Do you think public funding for arts and culture is justified?",
        description: "affirmation → cultural preservation → societal well-being",
        ideaFormula: ["Quan điểm rõ ràng (Stance)", "Bảo tồn bản sắc dân tộc (Heritage)", "Nâng cao chất lượng cuộc sống (Well-being)"],
        bulletPoints: [
          "Khẳng định nghệ thuật không phải là thứ xa xỉ mà là linh hồn của một quốc gia.",
          "Giúp lưu giữ di sản cho các thế hệ mai sau.",
          "Nuôi dưỡng tâm hồn nhân văn và sức sáng tạo của giới trẻ."
        ],
        starters: [
          "Public investment in cultural arts is not merely justified; it is...",
          "Art is the spiritual heartbeat of a civilization that...",
          "Without state patronage, countless priceless traditions would..."
        ],
        sampleHighBand: "Public sponsorship for arts and culture is wholeheartedly warranted. Far from being an indulgent luxury, artistic heritage embodies the cultural soul of a society. Subsidizing galleries and indigenous crafts preserves collective identity and inspires future creative generations."
      }
    ]
  },
  {
    day: 17,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Talking About Safety and Security",
    subtitle: "Học từ vựng về an ninh gia đình, bảo mật mạng cá nhân, cảnh giác lừa đảo và xử lý tình huống khẩn cấp.",
    category: "An toàn & Bảo mật",
    icon: "ShieldAlert",
    accentColor: "blue",
    grammarFocus: "Cấu trúc đưa ra lời khuyên: It is imperative to take precautions / Under no circumstances should you...",
    keywords: [
      { word: "security measures", meaning: "các biện pháp an ninh", example: "Installing smart surveillance cameras is one of the most effective security measures." },
      { word: "take precautions", meaning: "thực hiện các biện pháp phòng ngừa", example: "Citizens should take precautions like double-locking gates before leaving for vacation." },
      { word: "identity theft & phishing scams", meaning: "đánh cắp danh tính & lừa đảo trực tuyến", example: "Be cautious with unverified email attachments to avert identity theft and phishing scams." },
      { word: "stay alert and vigilant", meaning: "luôn tỉnh táo và cảnh giác", example: "It is crucial to stay alert and vigilant when withdrawing cash in crowded public zones." },
      { word: "emergency response", meaning: "phản ứng trong tình huống khẩn cấp", example: "Schools must conduct drills to train children in swift emergency response." },
      { word: "two-factor authentication (2FA)", meaning: "xác thực hai yếu tố", example: "Enabling two-factor authentication safeguards your digital footprint against unauthorized breaches." }
    ],
    questions: [
      {
        question: "What steps do you take to safeguard your personal data online?",
        description: "awareness of threats → practical digital habits → peace of mind",
        ideaFormula: ["Nhận thức về rủi ro mạng (Threats)", "Thói quen bảo mật cụ thể (Habits)", "Sự an tâm mang lại (Peace of mind)"],
        bulletPoints: [
          "Nhận thức về các chiêu trò lừa đảo qua mạng (scams, leaks).",
          "Biện pháp cụ thể: dùng mật khẩu mạnh, bật 2FA, không bấm link lạ.",
          "Thói quen sao lưu dữ liệu quan trọng định kỳ."
        ],
        starters: [
          "Given the rampant proliferation of cybercrime, I take...",
          "My frontline defense strategy involves...",
          "Additionally, I make it a non-negotiable habit to..."
        ],
        sampleHighBand: "Given the rampant prevalence of cyber fraud, I adhere to stringent digital hygiene. I employ unique 16-character passphrases managed by an encrypted password locker, coupled with hardware-key two-factor authentication on all sensitive financial and email accounts."
      },
      {
        question: "What should someone do when confronted with an unexpected emergency?",
        description: "immediate calm → assess danger → execute protocol & call for help",
        ideaFormula: ["Bình tĩnh hàng đầu (Calmness)", "Đánh giá tình huống (Assessment)", "Hành động theo quy trình & Gọi trợ giúp (Action/Help)"],
        bulletPoints: [
          "Bước 1: Hít thở sâu, giữ bình tĩnh, tránh hoảng loạn đám đông.",
          "Bước 2: Nhanh chóng nhận diện lối thoát hiểm hoặc vị trí an toàn.",
          "Bước 3: Gọi ngay đường dây nóng cứu hộ và giúp đỡ người bị nạn nếu có thể."
        ],
        starters: [
          "In any crisis, the golden rule is to keep panic at bay because...",
          "The first proactive step is assessing the environment for...",
          "Simultaneously, one should alert emergency responders by..."
        ],
        sampleHighBand: "When faced with an acute emergency, maintaining psychological composure is paramount, as panic paralyzes sound judgment. One should immediately assess exit avenues, relocate vulnerable individuals to safety, and swiftly contact emergency rescue hotlines."
      }
    ]
  },
  {
    day: 18,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Volunteering and Helping Others",
    subtitle: "Học từ vựng về hoạt động thiện nguyện, đóng góp cho cộng đồng và giá trị của sự sẻ chia.",
    category: "Cộng đồng & Thiện nguyện",
    icon: "HandHeart",
    accentColor: "blue",
    grammarFocus: "Cấu trúc biểu đạt sự đồng cảm: make a tangible difference / give back to society.",
    keywords: [
      { word: "volunteer work", meaning: "công việc tình nguyện", example: "Engaging in volunteer work broadens your empathy towards underprivileged communities." },
      { word: "give back to the community", meaning: "đóng góp cống hiến cho cộng đồng", example: "Successful enterprises must actively give back to the community through philanthropic initiatives." },
      { word: "make a tangible difference", meaning: "tạo ra sự thay đổi rõ rệt", example: "Even modest donations of books can make a tangible difference in a rural child's education." },
      { word: "underprivileged individuals", meaning: "những người có hoàn cảnh khó khăn", example: "Our weekend charity drive distributed warm meals to underprivileged individuals." },
      { word: "foster empathy and solidarity", meaning: "nuôi dưỡng lòng trắc ẩn và tinh thần đoàn kết", example: "Community service projects foster deep empathy and solidarity among youths." },
      { word: "charitable donation", meaning: "khoản quyên góp từ thiện", example: "Transparent charitable donations inspire widespread civic participation." }
    ],
    questions: [
      {
        question: "Have you ever participated in any community volunteer activity?",
        description: "event & organization → core responsibility → emotional fulfillment",
        ideaFormula: ["Hoạt động tham gia (Activity)", "Nhiệm vụ đóng góp (Responsibility)", "Cảm xúc và giá trị đọng lại (Fulfillment)"],
        bulletPoints: [
          "Kể về một hoạt động thiện nguyện: dạy học cho trẻ em vùng cao, hiến máu nhân đạo, dọn rác bãi biển.",
          "Nêu đóng góp cụ thể của bạn cùng đồng đội.",
          "Cảm nhận sự ấm áp và ý nghĩa khi nhìn thấy nụ cười của người được giúp đỡ."
        ],
        starters: [
          "During my college years, I had the privilege of taking part in...",
          "My primary assignment was to coordinate...",
          "Witnessing the genuine gratitude on their faces made me realize that..."
        ],
        sampleHighBand: "During my university tenure, I volunteered with a student charity providing free weekend English tutoring for underprivileged children in suburban shelters. Witnessing their enthusiasm and gradual confidence was a profoundly humbling and gratifying milestone for me."
      },
      {
        question: "Why should teenagers be actively encouraged to engage in volunteering?",
        description: "character building → social awareness → career soft skills",
        ideaFormula: ["Rèn luyện nhân cách (Character)", "Nhận thức xã hội (Social awareness)", "Kỹ năng thực tế (Soft skills)"],
        bulletPoints: [
          "Giúp các bạn trẻ thoát khỏi màn hình điện thoại và sự bảo bọc quá mức.",
          "Thấu hiểu hoàn cảnh của người khác, bớt tính vị kỷ.",
          "Học kỹ năng làm việc nhóm, giao tiếp và giải quyết vấn đề thực tế."
        ],
        starters: [
          "Exposing teenagers to community service is invaluable because...",
          "It punctures the bubble of self-centeredness and instills...",
          "Moreover, collaborating on real humanitarian challenges develops..."
        ],
        sampleHighBand: "Introducing adolescents to volunteer projects early in life is immensely beneficial. It pulls them away from digital self-absorption and instills deep societal empathy. Furthermore, orchestrating community drives hones vital leadership and communication competencies."
      }
    ]
  },
  {
    day: 19,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Expressing Opinions on Current Issues",
    subtitle: "Học từ vựng để thảo luận về môi trường, trí tuệ nhân tạo, tác động xã hội và cách lập luận đa chiều.",
    category: "Vấn đề thời sự",
    icon: "Globe",
    accentColor: "blue",
    grammarFocus: "Cấu trúc bày tỏ quan điểm khách quan: From my vantage point / We must weigh the pros and cons of...",
    keywords: [
      { word: "from my perspective / in my opinion", meaning: "theo quan điểm góc nhìn của tôi", example: "From my perspective, sustainable development must take precedence over short-term profits." },
      { word: "controversial topic", meaning: "chủ đề gây tranh cãi", example: "The ethical boundaries of AI automation remain a highly controversial topic." },
      { word: "pros and cons / double-edged sword", meaning: "ưu và nhược điểm / con dao hai lưỡi", example: "Social media algorithms are a classic double-edged sword for teenagers." },
      { word: "address systemic issues", meaning: "giải quyết các vấn đề mang tính hệ thống", example: "Governments must collaborate internationally to address systemic climate crises." },
      { word: "environmental impact", meaning: "tác động đến môi trường sinh thái", example: "Fast fashion imposes a catastrophic environmental impact due to textile waste." },
      { word: "artificial intelligence revolution", meaning: "cuộc cách mạng trí tuệ nhân tạo", example: "The artificial intelligence revolution is reshaping traditional white-collar professions." }
    ],
    questions: [
      {
        question: "Do you view Artificial Intelligence as a beneficial tool or an existential threat?",
        description: "balanced stance → revolutionary merits → regulatory risks → forward vision",
        ideaFormula: ["Lập trường cân bằng (Stance)", "Mặt tích cực vượt trội (Benefits)", "Nguy cơ tiềm ẩn cần kiểm soát (Risks)", "Tầm nhìn tương lai (Vision)"],
        bulletPoints: [
          "Đánh giá AI là công cụ tăng năng suất đột phá trong y tế, giáo dục, lập trình.",
          "Cảnh báo rủi ro: thông tin sai lệch (deepfakes), mất việc làm hàng loạt, phụ thuộc tư duy.",
          "Kết luận: Chìa khóa nằm ở đạo đức và khung pháp lý quản trị của con người."
        ],
        starters: [
          "I view artificial intelligence fundamentally as a powerful amplifier, yet...",
          "On the constructive side, AI automates mundane complexity, allowing...",
          "Nevertheless, without stringent ethical guardrails, we risk..."
        ],
        sampleHighBand: "I perceive artificial intelligence as a quintessential double-edged sword. When harnessed responsibly, it accelerates scientific breakthroughs in medicine and democratizes personalized education. However, without proactive ethical governance, risks like algorithmic bias and widespread workforce displacement could become destabilizing."
      },
      {
        question: "What current global challenge concerns you the most, and why?",
        description: "naming the challenge → root causes → urgency of collaborative action",
        ideaFormula: ["Nêu tên thách thức toàn cầu (Challenge)", "Nguyên nhân cốt lõi (Root causes)", "Hệ quả & Hành động cấp thiết (Urgency)"],
        bulletPoints: [
          "Nêu vấn đề: biến đổi khí hậu (climate change), khủng hoảng nước sạch, bất bình đẳng.",
          "Nguyên nhân: lượng khí thải nhà kính, khai thác tài nguyên cạn kiệt.",
          "Hậu quả hiện hữu: thời tiết cực đoan, hạn hán, di dân môi trường."
        ],
        starters: [
          "The most alarming crisis currently confronting humanity is without doubt...",
          "This issue stems predominantly from decades of...",
          "Unless world governments enforce radical emission cutbacks, we will witness..."
        ],
        sampleHighBand: "The global phenomenon that causes me the greatest concern is escalating climate volatility. Extreme meteorological events, from severe droughts to unprecedented flash floods, are already displacing vulnerable communities. Addressing this requires immediate multilateral policy enforcement rather than empty pledges."
      }
    ]
  },
  {
    day: 20,
    stage: 2,
    stageName: "Giai đoạn 2: Phát triển ý tưởng và thảo luận",
    title: "Discussing Future Plans and Aspirations",
    subtitle: "Học từ vựng để nói về ước mơ, kế hoạch 5 năm tới và cách phấn đấu để đạt tiềm năng tối đa.",
    category: "Tương lai & Khát vọng",
    icon: "Rocket",
    accentColor: "blue",
    grammarFocus: "Thì tương lai hoàn thành (Future Perfect): By 2030, I will have achieved...",
    keywords: [
      { word: "long-term aspiration", meaning: "khát vọng/nguyện vọng dài hạn", example: "My long-term aspiration is to establish an educational nonprofit foundation." },
      { word: "strive for excellence", meaning: "luôn phấn đấu hướng đến sự xuất sắc", example: "I continually strive for professional excellence in software craftsmanship." },
      { word: "reach my full potential", meaning: "chạm đến tiềm năng tối đa của bản thân", example: "Stepping outside routine comfort zones allows me to reach my full potential." },
      { word: "settle down", meaning: "ổn định cuộc sống gia đình lâu dài", example: "I intend to travel extensively for another few years before deciding to settle down." },
      { word: "in the long run", meaning: "về lâu về dài", example: "Investing in English fluency and critical thinking yields compounding dividends in the long run." },
      { word: "look forward to", meaning: "rất hào hứng mong đợi (+ V-ing)", example: "I eagerly look forward to launching our tech product into the international market." }
    ],
    questions: [
      {
        question: "What is your biggest personal or professional goal for the next five years?",
        description: "defining the ambition → key milestones → practical roadmap",
        ideaFormula: ["Mục tiêu lớn nhất (Ambition)", "Các mốc quan trọng (Milestones)", "Lộ trình thực hiện (Roadmap)"],
        bulletPoints: [
          "Nêu khát vọng sự nghiệp hoặc cá nhân cao nhất trong 5 năm tới.",
          "Các bước chuẩn bị: trau dồi chuyên môn, xây dựng mạng lưới quan hệ, tích lũy tài chính.",
          "Tác động của việc đạt được mục tiêu đó đối với sự tự tin của bạn."
        ],
        starters: [
          "My paramount ambition for the upcoming five-year window is to...",
          "To translate this vision into concrete reality, my roadmap entails...",
          "Reaching this milestone would represent a defining turning point because..."
        ],
        sampleHighBand: "My foremost aspiration over the next five years is to transition from a senior software engineer into a product architect leading international teams. To achieve this, I am actively sharpening my architectural design competencies, mastering English articulation, and cultivating managerial acumen."
      },
      {
        question: "Do you envision yourself living or working abroad in the future?",
        description: "desire & destination → cultural and career motivation → roots and return",
        ideaFormula: ["Mong muốn & Điểm đến (Destination)", "Động lực học hỏi & trải nghiệm (Motivation)", "Gốc rễ quê hương (Roots)"],
        bulletPoints: [
          "Chia sẻ dự định sống hoặc làm việc ở nước ngoài (e.g., Singapore, Europe, Australia).",
          "Mục đích: tiếp cận công nghệ đỉnh cao, trải nghiệm đa văn hóa.",
          "Ý định mang kiến thức và kinh nghiệm trở về đóng góp cho quê hương."
        ],
        starters: [
          "Living and working overseas has always been an enticing prospect for me...",
          "I am particularly drawn to tech hubs in... because...",
          "However, in the grand scheme of things, my ultimate wish is to return and..."
        ],
        sampleHighBand: "I definitely aspire to spend a few years working in a global tech epicenter like Singapore or Vancouver. Immersing myself in a hyper-diverse ecosystem would accelerate my professional growth. However, my long-term intent is to bring those advanced methodologies back to enrich our domestic tech landscape."
      }
    ]
  },

  // ==================== GIAI ĐOẠN 3: KỂ CHUYỆN VÀ THẢO LUẬN CHUYÊN SÂU (DAY 21 - DAY 30) ====================
  {
    day: 21,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Environmental Issues and Plastic Use",
    subtitle: "Học từ vựng về ô nhiễm rác thải nhựa, dấu chân carbon và giải pháp phát triển bền vững.",
    category: "Môi trường & Phát triển xanh",
    icon: "Leaf",
    accentColor: "indigo",
    grammarFocus: "Cấu trúc đề xuất chính sách: Governments ought to mandate / Citizens should transition towards...",
    keywords: [
      { word: "single-use plastics", meaning: "nhựa dùng một lần", example: "Banning single-use plastics in supermarkets is a pivotal step toward marine preservation." },
      { word: "biodegradable packaging", meaning: "bao bì phân hủy sinh học", example: "Leading consumer brands are adopting biodegradable packaging derived from cassava." },
      { word: "carbon footprint", meaning: "dấu chân carbon (lượng khí thải cá nhân)", example: "Adopting a plant-rich diet and cycling regularly shrinks your individual carbon footprint." },
      { word: "contaminate marine ecosystems", meaning: "làm ô nhiễm hệ sinh thái biển", example: "Microplastics contaminate marine ecosystems and enter our global food chain." },
      { word: "environmental sustainability", meaning: "sự bền vững môi trường", example: "Corporate viability without environmental sustainability is an obsolete model." },
      { word: "waste sorting at source", meaning: "phân loại rác tại nguồn", example: "Practicing waste sorting at source makes municipal recycling significantly more efficient." }
    ],
    questions: [
      {
        question: "How frequently do you use single-use plastics, and how are you trying to reduce them?",
        description: "past habits → current eco-friendly adjustments → future zero-waste intent",
        ideaFormula: ["Thói quen trước đây (Past habits)", "Hành động xanh hiện tại (Current adjustments)", "Định hướng lâu dài (Zero-waste intent)"],
        bulletPoints: [
          "Thừa nhận trước đây dùng nhiều túi nilon, cốc nhựa vì sự tiện lợi.",
          "Thay đổi tích cực hiện tại: mang bình giữ nhiệt, dùng túi vải đi siêu thị, từ chối ống hút nhựa.",
          "Mục tiêu hướng tới lối sống giảm thiểu rác thải (low-waste lifestyle)."
        ],
        starters: [
          "Historically, I must confess I relied heavily on single-use plastics, but...",
          "Recently, I have adopted conscious habits such as carrying...",
          "Moving forward, my goal is to phase out..."
        ],
        sampleHighBand: "Historically, I was guilty of taking plastic bags for granted due to pure convenience. However, over the past year, I have made a deliberate lifestyle pivot: I invariably carry a stainless steel tumbler and canvas tote bags, which has drastically curtailed my daily plastic footprint."
      },
      {
        question: "What actionable steps can individuals take to help combat global plastic pollution?",
        description: "small daily habit changes → consumer voting power → collective community impact",
        ideaFormula: ["Thay đổi thói quen nhỏ hàng ngày (Daily habits)", "Quyền lực người tiêu dùng (Consumer choice)", "Sức mạnh lan tỏa cộng đồng (Collective impact)"],
        bulletPoints: [
          "Phân loại rác thải tại gia đình (tách nhựa tái chế, rác hữu cơ).",
          "Ưu tiên mua sắm từ các thương hiệu cam kết dùng bao bì tái sinh.",
          "Lan tỏa ý thức cho người thân và tham gia các chiến dịch làm sạch địa phương."
        ],
        starters: [
          "While systemic industrial reform is paramount, grassroots individual actions like...",
          "Consumers wield immense power simply by patronizing brands that...",
          "Collectively, tiny daily choices compound into..."
        ],
        sampleHighBand: "Individuals can make a tangible difference through consistent grassroots habits: segregating recyclables at home, refusing disposable cutlery during takeout orders, and supporting businesses that prioritize biodegradable packaging. Consumer demand is the fastest catalyst for corporate change."
      }
    ]
  },
  {
    day: 22,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Overcoming Conflict and Solving Problems",
    subtitle: "Học từ vựng về giải quyết bất đồng, lắng nghe đa chiều, tìm kiếm thỏa hiệp và nhận trách nhiệm.",
    category: "Xử lý xung đột & Đàm phán",
    icon: "Puzzle",
    accentColor: "indigo",
    grammarFocus: "Mệnh đề đảo ngữ: Only by actively listening can we bridge severe misunderstandings.",
    keywords: [
      { word: "interpersonal conflict", meaning: "mâu thuẫn giữa các cá nhân", example: "Addressing interpersonal conflict with emotional maturity prevents workplace toxicity." },
      { word: "clear up misunderstandings", meaning: "giải tỏa những hiểu lầm", example: "An honest one-on-one conversation is usually sufficient to clear up misunderstandings." },
      { word: "reach a constructive compromise", meaning: "đạt được thỏa hiệp mang tính xây dựng", example: "Both departments compromised on the delivery schedule to ensure project success." },
      { word: "see things from their perspective", meaning: "đặt mình vào góc nhìn của người khác", example: "Empathy requires making an authentic effort to see things from their perspective." },
      { word: "take ownership of mistakes", meaning: "dũng cảm nhận trách nhiệm về lỗi sai", example: "True leaders take immediate ownership of mistakes rather than casting blame on subordinates." },
      { word: "de-escalate tense situations", meaning: "hạ nhiệt tình huống căng thẳng", example: "Maintaining a calm, measured vocal tone helps de-escalate tense confrontations." }
    ],
    questions: [
      {
        question: "Can you describe a time when you experienced a conflict, and how you resolved it?",
        description: "context & root cause → diplomatic intervention → harmonious outcome",
        ideaFormula: ["Bối cảnh & Nguyên nhân bất đồng (Context)", "Cách xử lý khéo léo (Resolution)", "Kết quả hòa hợp (Harmonious outcome)"],
        bulletPoints: [
          "Bối cảnh: bất đồng ý kiến trong dự án nhóm đại học hoặc công việc công ty.",
          "Nguyên nhân: bất đồng về hạn chót và phân chia trách nhiệm.",
          "Hành động: chủ động mời đối phương nói chuyện riêng, lắng nghe không phán xét, tìm giải pháp win-win."
        ],
        starters: [
          "A memorable disagreement occurred during a high-stakes project when...",
          "The crux of the tension arose from differing viewpoints regarding...",
          "Instead of escalating matters, I initiated a private sit-down where we..."
        ],
        sampleHighBand: "A vivid example occurred during an urgent software rollout when my colleague and I clashed over architectural priorities. Recognizing that passive aggression would derail delivery, I proposed a coffee chat to dissect our assumptions neutrally. By blending his security concerns with my speed requirements, we engineered a superior hybrid solution."
      },
      {
        question: "Why do so many people find it excruciatingly difficult to admit they made a mistake?",
        description: "psychological ego defense → fear of judgment → cultivating growth maturity",
        ideaFormula: ["Cơ chế cái tôi bảo vệ (Ego defense)", "Nỗi sợ bị phán xét (Fear of judgment)", "Sự trưởng thành cần thiết (Maturity)"],
        bulletPoints: [
          "Cái tôi cá nhân (ego) khiến con người sợ bị coi là yếu kém hoặc thất bại.",
          "Nỗi sợ mất vị thế, sợ bị chỉ trích trong môi trường làm việc độc hại.",
          "Ý nghĩa: Dám nhận lỗi là biểu hiện cao nhất của sự dũng cảm và tư duy phát triển."
        ],
        starters: [
          "The primary psychological barrier to acknowledging errors is the fragile human ego...",
          "Many individuals dread admitting fault because they fear...",
          "In enlightened environments, however, owning mistakes is championed as..."
        ],
        sampleHighBand: "The reluctance to concede mistakes is rooted in the human ego's instinctive defense mechanism. People erroneously equate admitting an error with intellectual incompetence or vulnerability to censure. In reality, candidly owning one's blunders is the hallmark of genuine emotional maturity."
      }
    ]
  },
  {
    day: 23,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Discussing What Success and Failure Mean to You",
    subtitle: "Học từ vựng để định nghĩa thành công, cách đón nhận thất bại như bài học quý và tư duy phát triển.",
    category: "Triết lý thành công & Thất bại",
    icon: "Trophy",
    accentColor: "indigo",
    grammarFocus: "Câu chẻ nhấn mạnh: It is not material wealth, but inner contentment that truly defines success.",
    keywords: [
      { word: "redefine personal success", meaning: "tái định nghĩa thành công cá nhân", example: "As you mature, you tend to redefine personal success away from ostentatious status symbols." },
      { word: "temporary setback", meaning: "bước lùi/thất bại tạm thời", example: "Failing an entrance examination was merely a temporary setback, not a fatal defeat." },
      { word: "persevere through adversity", meaning: "kiên trì vượt qua nghịch cảnh", example: "Those who persevere through adversity inevitably unlock their fullest capabilities." },
      { word: "growth mindset", meaning: "tư duy phát triển", example: "Cultivating a growth mindset transforms harsh criticism into actionable fuel for improvement." },
      { word: "sense of inner fulfillment", meaning: "cảm giác trọn vẹn, mãn nguyện từ bên trong", example: "Living in alignment with your personal core values yields profound inner fulfillment." },
      { word: "extract valuable lessons", meaning: "chắt lọc những bài học quý báu", example: "Wise leaders extract valuable lessons from every failed business endeavor." }
    ],
    questions: [
      {
        question: "What is your personal definition of genuine success?",
        description: "rejecting superficial metrics → defining inner harmony → continuous growth",
        ideaFormula: ["Bác bỏ tiêu chuẩn hời hợt (Superficial metrics)", "Sự bình an nội tâm & Cống hiến (Inner harmony)", "Học tập và tiến bộ liên tục (Continuous growth)"],
        bulletPoints: [
          "Thành công không chỉ là tiền bạc hay danh vọng xã hội gán ghép.",
          "Thành công thực sự là sự thanh thản trong tâm hồn, gia đình hạnh phúc.",
          "Được làm công việc mình say mê và tạo giá trị cho người khác."
        ],
        starters: [
          "To my mind, genuine success cannot be measured solely by bank balances or...",
          "I define true success through the prism of...",
          "Ultimately, going to sleep with peace of mind and knowing that..."
        ],
        sampleHighBand: "To my mind, authentic success cannot be quantified merely by material wealth or prestigious corporate titles. I define it as maintaining mental equilibrium, nurturing sincere relationships with loved ones, and having the autonomy to pursue meaningful creative work every single day."
      },
      {
        question: "Tell me about a notable failure in your life and what it taught you.",
        description: "the painful failure → emotional processing → the breakthrough lesson",
        ideaFormula: ["Cú vấp ngã đau đớn (The failure)", "Quá trình vượt qua nỗi buồn (Emotional processing)", "Bài học đột phá đổi đời (Breakthrough lesson)"],
        bulletPoints: [
          "Kể về một lần thất bại: trượt một kỳ thi quan trọng, dự án đầu tay bị từ chối, thất bại khởi nghiệp.",
          "Cảm xúc ban đầu: thất vọng, hoài nghi năng lực bản thân.",
          "Bước ngoặt: nhìn nhận lại điểm yếu, rèn luyện nghiêm túc và quay trở lại mạnh mẽ hơn."
        ],
        starters: [
          "A seminal failure that reshaped my trajectory was when I...",
          "Initially, the sting of defeat left me feeling deeply...",
          "However, in retrospect, that setback was the greatest blessing because it taught me..."
        ],
        sampleHighBand: "A pivotal failure occurred when my first startup venture collapsed after six grueling months due to poor cash flow management. While devastating at the time, dissecting that failure demystified entrepreneurship for me and taught me financial prudence that no classroom could ever teach."
      }
    ]
  },
  {
    day: 24,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Sharing Manners and Customs From Your Culture",
    subtitle: "Học từ vựng về phong tục truyền thống, phép lịch sự bàn ăn, sự tôn kính tiền bối và các điều cấm kỵ.",
    category: "Văn hóa & Phong tục",
    icon: "Landmark",
    accentColor: "indigo",
    grammarFocus: "Mẫu câu so sánh văn hóa: In stark contrast to Western individualism, Vietnamese culture emphasizes...",
    keywords: [
      { word: "traditional customs", meaning: "các phong tục truyền thống tốt đẹp", example: "Visiting ancestral graves and presenting lucky money are cherished traditional customs during Tet." },
      { word: "show utmost respect to elders", meaning: "thể hiện sự tôn kính tột bậc với bậc trưởng bối", example: "Vietnamese etiquette dictates that younger generations show utmost respect to elders." },
      { word: "table manners and etiquette", meaning: "quy tắc ứng xử lịch sự trên bàn ăn", example: "Waiting for family elders to initiate eating is a foundational element of table manners." },
      { word: "cultural taboos", meaning: "những điều cấm kỵ trong văn hóa", example: "Sticking chopsticks vertically into a bowl of rice is considered a grave cultural taboo." },
      { word: "ancestral worship", meaning: "tục thờ cúng tổ tiên", example: "Ancestral worship serves as a spiritual bridge reinforcing gratitude across generations." },
      { word: "warm hospitality", meaning: "lòng hiếu khách nồng hậu", example: "Foreign tourists are perpetually charmed by the warm hospitality of Vietnamese villagers." }
    ],
    questions: [
      {
        question: "What is an important custom or tradition in your culture that you cherish?",
        description: "name the custom → rituals and practices → symbolic spiritual meaning",
        ideaFormula: ["Tên phong tục (Custom)", "Các nghi thức thực hiện (Rituals)", "Ý nghĩa biểu tượng tâm linh (Meaning)"],
        bulletPoints: [
          "Nêu phong tục: ngày Tết Nguyên Đán, mâm cơm tất niên, tục mừng tuổi, tết Trung Thu.",
          "Các hoạt động gia đình sum vầy cùng gói bánh chưng, dọn dẹp nhà cửa.",
          "Ý nghĩa thiêng liêng: gắn kết huyết thống, tưởng nhớ tổ tiên, cầu mong bình an."
        ],
        starters: [
          "A cultural tradition that holds immense emotional resonance for me is...",
          "During this sacred occasion, families customarily gather to...",
          "This ceremony symbolizes not just celebration, but a profound renewal of..."
        ],
        sampleHighBand: "A tradition I hold exceptionally dear is the communal Tet reunion dinner on New Year's Eve. Gathering multiple generations around a steaming pot of traditional stew and candied ginger encapsulates our core values of filial piety and familial solidarity."
      },
      {
        question: "What are some crucial cultural taboos foreign travelers should be mindful of in Vietnam?",
        description: "identifying key taboos → context of temples/dress code → respectful behavior",
        ideaFormula: ["Chỉ ra các điều cấm kỵ (Key taboos)", "Bối cảnh đền chùa & trang phục (Context)", "Cách cư xử chuẩn mực (Respect)"],
        bulletPoints: [
          "Quy tắc trang phục kín đáo khi vào đền, chùa, lăng tẩm.",
          "Không dùng ngón tay chỉ thẳng vào người khác hoặc xoa đầu trẻ em.",
          "Tôn trọng đồ thờ cúng và xin phép trước khi chụp ảnh người dân bản địa."
        ],
        starters: [
          "Visitors venturing into Vietnam should definitely be conscious of...",
          "Particularly when entering sacred temples, modest attire is...",
          "Demonstrating cultural sensitivity ensures that locals will..."
        ],
        sampleHighBand: "Visitors traveling in Vietnam should observe modesty when entering pagodas and shrines; wearing clothing that covers shoulders and knees is strictly expected. Furthermore, pointing one's feet directly toward religious altars or touching someone's head is considered disrespectful."
      }
    ]
  },
  {
    day: 25,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Talking About Childhood Memories and Lessons",
    subtitle: "Học từ vựng về thời thơ ấu vô tư, những trò chơi dân gian, hình mẫu lý tưởng và bài học làm người.",
    category: "Ký ức tuổi thơ",
    icon: "Sparkles",
    accentColor: "indigo",
    grammarFocus: "Cấu trúc hồi tưởng: I used to... / I vividly recall... / Looking back on my formative years...",
    keywords: [
      { word: "vivid childhood memory", meaning: "kỷ niệm tuổi thơ sống động, rõ nét", example: "I retain a vivid childhood memory of flying bamboo kites across golden harvested rice paddies." },
      { word: "carefree days", meaning: "những ngày tháng thảnh thơi, không âu lo", example: "I genuinely miss the carefree days when our sole obligation was finishing homework before dusk." },
      { word: "loving upbringing", meaning: "sự nuôi dưỡng đầy tình thương yêu", example: "My parents provided a disciplined yet immensely loving upbringing." },
      { word: "cherish simple joys", meaning: "trân trọng những niềm vui giản dị", example: "Growing up in a countryside village taught me to cherish simple joys." },
      { word: "role model", meaning: "hình mẫu lý tưởng noi theo", example: "My grandfather was my foremost role model; his integrity shaped my moral compass." },
      { word: "life-changing moral lesson", meaning: "bài học đạo đức thay đổi cuộc đời", example: "Getting caught in a childhood lie taught me a life-changing moral lesson about honesty." }
    ],
    questions: [
      {
        question: "What is your most vivid and cherished childhood memory?",
        description: "setting the scene → sensory details → why it warms your heart",
        ideaFormula: ["Tái hiện không gian (Setting)", "Chi tiết xúc giác/âm thanh (Sensory details)", "Cảm xúc ấm áp đọng lại (Warmth)"],
        bulletPoints: [
          "Bối cảnh: những buổi trưa hè chơi trốn tìm, tắm sông, thả diều cùng lũ bạn cùng xóm.",
          "Chi tiết cảm giác: mùi rơm rạ thơm nồng, tiếng ve kêu râm ran, tiếng cười giòn tan.",
          "Cảm nhận sự may mắn khi có một tuổi thơ không bị chi phối bởi màn hình điện thoại."
        ],
        starters: [
          "My most cherished childhood reminiscence takes me back to...",
          "I can still vividly recall the sensory impression of...",
          "Looking back, that innocent era bestowed upon me..."
        ],
        sampleHighBand: "My most vivid childhood memory revolves around summer afternoons flying homemade paper kites over open rice paddies with village friends. The exhilarating sensation of running barefoot against the breeze, completely untethered from digital screens, remains an irreplaceable memory."
      },
      {
        question: "Who was your greatest role model while growing up, and how did they influence you?",
        description: "identifying the person → core admirable qualities → lasting character imprint",
        ideaFormula: ["Người ảnh hưởng lớn nhất (Role model)", "Phẩm chất đáng kính phục (Qualities)", "Dấu ấn nhân cách để lại (Imprint)"],
        bulletPoints: [
          "Người hình mẫu: cha, mẹ, ông bà, hoặc một người thầy cô đặc biệt.",
          "Phẩm chất: sự cần cù, đức hy sinh thầm lặng, lòng vị tha và thái độ tích cực.",
          "Cách tấm gương đó định hình cách bạn đối nhân xử thế ngày hôm nay."
        ],
        starters: [
          "Without question, my ultimate childhood role model was my...",
          "What commanded my deepest admiration was their unwavering...",
          "Their lived example imprinted upon me the lifelong principle of..."
        ],
        sampleHighBand: "Without hesitation, my mother was my primary beacon of inspiration. Despite grueling financial hardships, she managed our household with unflagging grace and relentless optimism. Her work ethic instilled in me the conviction that resilience can conquer any circumstance."
      }
    ]
  },
  {
    day: 26,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Describing a Difficult Decision You Had to Make",
    subtitle: "Học từ vựng về tình thế lưỡng nan, cân nhắc được mất, lắng nghe trực giác và đưa ra lựa chọn bản lĩnh.",
    category: "Ra quyết định & Bản lĩnh",
    icon: "Scale",
    accentColor: "indigo",
    grammarFocus: "Câu điều kiện loại 3 (Third Conditional): Had I not made that decision, I would never have...",
    keywords: [
      { word: "facing a tough dilemma", meaning: "đối mặt với tình thế tiến thoái lưỡng nan", example: "I was facing a tough dilemma between a secure corporate job and an uncertain startup." },
      { word: "weigh the pros and cons", meaning: "cân nhắc kỹ lưỡng giữa được và mất", example: "I spent sleepless nights weighing the pros and cons before submitting my resignation." },
      { word: "trust my gut feeling", meaning: "tin tưởng vào trực giác/linh tính", example: "When logic reached an impasse, I resolved to trust my gut feeling." },
      { word: "consult trusted mentors", meaning: "tham vấn các bậc tiền bối đáng tin cậy", example: "Consulting trusted mentors provided me with fresh perspective on the career pivot." },
      { word: "no regrets whatsoever", meaning: "hoàn toàn không chút nuối tiếc", example: "Though the road was arduous, I have no regrets whatsoever about that bold choice." },
      { word: "life-altering turning point", meaning: "bước ngoặt làm thay đổi quỹ đạo cuộc đời", example: "Relocating to a new city proved to be a life-altering turning point for my personal development." }
    ],
    questions: [
      {
        question: "Can you tell me about a challenging dilemma you had to resolve?",
        description: "the crossroads options → internal struggle & criteria → the decision made",
        ideaFormula: ["Hai ngã rẽ lựa chọn (The crossroads)", "Cuộc đấu tranh nội tâm (Internal struggle)", "Quyết định can đảm (Decision)"],
        bulletPoints: [
          "Mô tả hai lựa chọn khó khăn (e.g., chọn ngành học theo bố mẹ hay theo đam mê, rời bỏ vùng an toàn).",
          "Áp lực thời gian, nỗi sợ thất bại và sự do dự.",
          "Quyết định cuối cùng và cách bạn chịu trách nhiệm 100% với lựa chọn đó."
        ],
        starters: [
          "A profound dilemma that tested my resolve occurred when I had to choose between...",
          "On one hand, option A offered certainty, whereas option B promised...",
          "After rigorous soul-searching, I eventually resolved to..."
        ],
        sampleHighBand: "A consequential crossroads in my life arose when I had to choose between staying in a stable accounting career or leaping into the uncertain world of software development. After exhaustive soul-searching, I chose the steeper learning curve, which proved to be the most liberating decision of my life."
      },
      {
        question: "When making monumental choices, do you rely more on analytical logic or intuitive gut feeling?",
        description: "analytical vs intuition → synergy of both → personal decision framework",
        ideaFormula: ["Phân tích lý trí vs Linh tính (Logic vs Intuition)", "Sự kết hợp hoàn hảo (Synergy)", "Khung ra quyết định của bạn (Framework)"],
        bulletPoints: [
          "Lý trí giúp thu thập dữ liệu, phân tích rủi ro, dự đoán chi phí.",
          "Trực giác phản ánh giá trị cốt lõi và cảm xúc sâu thẳm bên trong.",
          "Cách bạn kết hợp cả hai: phân tích số liệu kỹ càng, rồi lắng nghe cảm nhận trái tim."
        ],
        starters: [
          "In my personal decision framework, I adopt a complementary blend of...",
          "Analytical logic is indispensable for mapping hazards, but...",
          "At the end of the day, intuition delivers the conviction needed to..."
        ],
        sampleHighBand: "I employ a synergistic synthesis of both faculties. I rely on rigorous analytical logic to gather data, evaluate trade-offs, and map worst-case scenarios. However, the ultimate catalyst for action invariably comes from intuitive alignment with my core internal values."
      }
    ]
  },
  {
    day: 27,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Exploring Personality Types (Introvert vs. Extrovert)",
    subtitle: "Học từ vựng phân tích tính cách hướng nội, hướng ngoại, người lưỡng tính và cách tái tạo năng lượng.",
    category: "Tâm lý học & Tính cách",
    icon: "BrainCircuit",
    accentColor: "indigo",
    grammarFocus: "Cấu trúc so sánh tương phản: While extroverts thrive in bustling crowds, introverts recharge in solitude.",
    keywords: [
      { word: "introvert / extrovert / ambivert", meaning: "người hướng nội / hướng ngoại / lưỡng tính", example: "I consider myself an ambivert who enjoys socializing yet craves solitude to recharge." },
      { word: "recharge in solitude", meaning: "tái tạo năng lượng trong sự tĩnh lặng", example: "Introverts recharge in solitude by reading or contemplating alone." },
      { word: "thrive in social gatherings", meaning: "tràn đầy năng lượng giữa đám đông", example: "Extroverts thrive in lively social gatherings where ideas bounce freely." },
      { word: "deep meaningful conversations", meaning: "những cuộc trò chuyện sâu sắc, ý nghĩa", example: "I gravitate towards deep meaningful conversations rather than superficial small talk." },
      { word: "thoughtful and observant", meaning: "trầm tư, quan sát tinh tế", example: "Introverted leaders are often remarkably thoughtful, observant, and empathetic listeners." },
      { word: "adaptable interpersonal skills", meaning: "kỹ năng tương tác xã hội linh hoạt", example: "Developing adaptable interpersonal skills is advantageous regardless of your inherent temperament." }
    ],
    questions: [
      {
        question: "Do you consider yourself an introvert, an extrovert, or an ambivert? Why?",
        description: "self-identification → energy recharge mechanism → social manifestations",
        ideaFormula: ["Tự nhận diện nhóm tính cách (Identification)", "Cơ chế nạp năng lượng (Recharge mechanism)", "Biểu hiện trong giao tiếp (Manifestation)"],
        bulletPoints: [
          "Xác định bản thân thuộc nhóm nào (hướng nội, hướng ngoại hay ambivert).",
          "Mô tả bạn lấy năng lượng từ đâu: một mình với trang sách hay giữa nhóm bạn huyên náo.",
          "Cách bạn ứng xử trong công việc và các buổi tiệc tùng."
        ],
        starters: [
          "I definitely gravitate towards the ambivert spectrum because...",
          "When it comes to recharging my cognitive battery, I find that...",
          "In professional group settings, I can be quite vocal, yet privately I..."
        ],
        sampleHighBand: "I identify primarily as an ambivert. While I display outgoing charisma and articulate ideas fluently in collaborative meetings, extended networking drains my battery. I inevitably need subsequent blocks of peaceful solitude to regain mental clarity."
      },
      {
        question: "What unique strengths do introverted individuals bring to professional workplaces?",
        description: "deep focus & concentration → active listening → calibrated decision making",
        ideaFormula: ["Khả năng tập trung sâu (Deep focus)", "Lắng nghe thấu cảm (Active listening)", "Ra quyết định thấu đáo (Calibrated decisions)"],
        bulletPoints: [
          "Khả năng làm việc độc lập với độ tập trung cao, ít bị xao nhãng.",
          "Lắng nghe kỹ lưỡng quan điểm của người khác trước khi lên tiếng.",
          "Phân tích thấu đáo các chi tiết nhỏ để hạn chế rủi ro cho toàn đội."
        ],
        starters: [
          "Introverts contribute indispensable strengths to any enterprise, notably...",
          "Their propensity for active listening allows them to...",
          "Furthermore, their capacity for sustained deep focus produces..."
        ],
        sampleHighBand: "Introverts bring immense quiet power to the workplace. Their natural inclination toward active listening allows them to synthesize complex feedback without ego. Moreover, their extraordinary capacity for uninterrupted deep work makes them formidable problem-solvers in analytical domains."
      }
    ]
  },
  {
    day: 28,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Imagining Hypothetical Scenarios (Like Winning the Lottery)",
    subtitle: "Học từ vựng về các tình huống giả định, tự do tài chính, hoạt động thiện nguyện và giữ vững bản ngã.",
    category: "Tình huống giả định",
    icon: "Sparkle",
    accentColor: "indigo",
    grammarFocus: "Câu điều kiện loại 2 (Second Conditional): If I won a massive jackpot, I would immediately...",
    keywords: [
      { word: "win the lottery jackpot", meaning: "trúng giải độc đắc xổ số", example: "If I were to win the lottery jackpot tomorrow, I would keep the news strictly confidential." },
      { word: "financial independence / freedom", meaning: "sự độc lập / tự do tài chính", example: "Achieving financial freedom grants you the luxury of dedicating time to pure passion projects." },
      { word: "philanthropic initiatives", meaning: "các sáng kiến thiện nguyện quy mô lớn", example: "A substantial portion of the windfall would be channeled into philanthropic initiatives." },
      { word: "travel the globe extensively", meaning: "chu du khắp năm châu bốn biển", example: "I would take a gap year to travel the globe extensively and learn diverse cultures." },
      { word: "stay grounded and humble", meaning: "giữ mình khiêm nhường, không sa ngã", example: "It is crucial to stay grounded and humble, regardless of unexpected wealth." },
      { word: "prudently invest capital", meaning: "đầu tư vốn một cách khôn ngoan", example: "I would consult seasoned financial advisors to prudently invest the capital for the long run." }
    ],
    questions: [
      {
        question: "If you unexpectedly won a multi-million-dollar lottery jackpot tomorrow, what would you do first?",
        description: "immediate shock & discretion → prudent allocation (family/debt/invest) → philanthropic goal",
        ideaFormula: ["Bình tĩnh & Bảo mật thông tin (Discretion)", "Phân bổ khôn ngoan: gia đình/nợ nần/đầu tư (Allocation)", "Cống hiến xã hội & Đam mê (Giving back)"],
        bulletPoints: [
          "Giữ kín thông tin, tránh chi tiêu bốc đồng để bảo vệ bản thân.",
          "Thanh toán mọi khoản nợ cho gia đình, trích quỹ đầu tư tạo dòng tiền thụ động.",
          "Dành ngân sách thành lập quỹ học bổng hoặc trung tâm bảo trợ cộng đồng."
        ],
        starters: [
          "If lightning struck and I won a monumental jackpot, my very first move would be...",
          "Once the initial euphoria subsided, I would allocate the funds into...",
          "Beyond personal security, I would establish a charitable trust to..."
        ],
        sampleHighBand: "If I won a staggering lottery windfall, my inaugural priority would be maintaining total discretion to protect my family's privacy. After clearing any familial debts and consulting fiduciary wealth managers, I would establish an endowment fund providing technology scholarships for underprivileged students."
      },
      {
        question: "If you attained complete financial freedom, would you continue working? Why?",
        description: "distinguishing work for survival vs work for purpose → passion projects → contribution",
        ideaFormula: ["Phân biệt làm vì sinh tồn vs vì đam mê (Survival vs Purpose)", "Các dự án phụng sự (Passion projects)", "Giữ cho trí óc luôn linh hoạt (Mental agility)"],
        bulletPoints: [
          "Chắc chắn vẫn tiếp tục làm việc, nhưng với tâm thế hoàn toàn mới (làm vì đam mê).",
          "Lao động mang lại mục đích sống, kỷ luật bản thân và sự kết nối với xã hội.",
          "Chuyển sang nghiên cứu, giảng dạy hoặc sáng tạo nghệ thuật không màng thù lao."
        ],
        starters: [
          "Even with absolute financial liberation, I would undoubtedly continue working because...",
          "Work is not merely a mechanism for survival; it provides an essential sense of...",
          "Rather than corporate drudgery, I would pour my energy into..."
        ],
        sampleHighBand: "I would unequivocally continue working, although the nature of that work would shift dramatically. Work provides an indispensable sense of purpose, daily structure, and intellectual vitality. Without a craft to master, idle luxury swiftly degenerates into existential emptiness."
      }
    ]
  },
  {
    day: 29,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Talking About News and Media Influence",
    subtitle: "Học từ vựng về truyền thông đại chúng, tin giả (fake news), giật tít câu view và tư duy phản biện.",
    category: "Truyền thông & Báo chí",
    icon: "Newspaper",
    accentColor: "indigo",
    grammarFocus: "Mẫu câu phân tích tính xác thực: One must exercise critical thinking to cross-examine sensational claims.",
    keywords: [
      { word: "reliable journalistic source", meaning: "nguồn tin tức báo chí đáng tin cậy", example: "I cross-reference breaking news against reliable journalistic sources like Reuters and BBC." },
      { word: "proliferation of fake news", meaning: "sự bùng nổ tràn lan của tin giả", example: "The uncontrolled proliferation of fake news on social networks inflames public hysteria." },
      { word: "sensational clickbait headlines", meaning: "tiêu đề giật gân câu view rẻ tiền", example: "Media outlets often craft sensational clickbait headlines to maximize ad impressions." },
      { word: "manipulate public perception", meaning: "thao túng nhận thức của dư luận", example: "Biased coverage can easily manipulate public perception regarding complex social issues." },
      { word: "verify information rigorously", meaning: "xác minh thông tin một cách nghiêm ngặt", example: "Citizens must learn to verify information rigorously before reposting dubious claims." },
      { word: "exercise critical media literacy", meaning: "thực hành tư duy phản biện truyền thông", example: "Teaching youngsters to exercise critical media literacy should be mandatory in schools." }
    ],
    questions: [
      {
        question: "How do you stay abreast of current affairs, and how do you filter out disinformation?",
        description: "information channels → verification checklist → cross-referencing habits",
        ideaFormula: ["Kênh tiếp nhận tin tức (Channels)", "Bộ lọc kiểm chứng (Verification checklist)", "Đối chiếu chéo đa nguồn (Cross-referencing)"],
        bulletPoints: [
          "Theo dõi qua các ứng dụng báo chí chính thống và podcast chuyên đề.",
          "Quy tắc vàng: không bao giờ tin ngay vào những tiêu đề giật gân trên mạng xã hội.",
          "Luôn kiểm tra nguồn tin gốc, tác giả và ngày xuất bản trước khi chia sẻ."
        ],
        starters: [
          "To keep informed amid the deluge of digital media, my go-to sources are...",
          "To insulate myself against sensationalized disinformation, I adopt a rule of...",
          "Whenever a claim sounds inflammatory, I make it a priority to cross-reference with..."
        ],
        sampleHighBand: "To stay informed without being overwhelmed, I rely on curated newsletters from reputable journalism hubs like Reuters and The Economist. Whenever encountering sensational assertions on social media, I rigorously cross-reference primary sources and withhold judgment until facts are verified."
      },
      {
        question: "Why do you think sensationalist clickbait headlines have become so pervasive today?",
        description: "attention economy & monetization → psychological triggers of curiosity/fear → impact on trust",
        ideaFormula: ["Kinh tế chú ý & Doanh thu quảng cáo (Attention economy)", "Đánh vào tâm lý tò mò/nỗi sợ (Psychological triggers)", "Xói mòn lòng tin độc giả (Erosion of trust)"],
        bulletPoints: [
          "Mô hình kinh doanh dựa trên lượt xem (pay-per-click) buộc các trang tin phải câu view.",
          "Khai thác cảm xúc mạnh: tò mò, sợ hãi, phẫn nộ của con người.",
          "Hệ quả: làm suy giảm uy tín của báo chí chân chính và gây hoang mang dư luận."
        ],
        starters: [
          "The epidemic of clickbait is predominantly driven by the modern attention economy, where...",
          "Media platforms exploit psychological triggers like outrage and curiosity because...",
          "Regrettably, this commercial obsession with clicks severely erodes..."
        ],
        sampleHighBand: "The omnipresence of sensationalist clickbait is the inevitable consequence of the ad-driven attention economy. Digital outlets are monetarily incentivized to harvest eyeballs at all costs, routinely weaponizing fear and outrage to maximize viral engagement, even at the cost of journalistic integrity."
      }
    ]
  },
  {
    day: 30,
    stage: 3,
    stageName: "Giai đoạn 3: Kể chuyện và thảo luận chuyên sâu",
    title: "Reflecting on Growth and Consistency",
    subtitle: "Học từ vựng để tổng kết trọn vẹn hành trình 30 ngày, ghi nhận sự tiến bộ và cam kết duy trì thói quen.",
    category: "Tổng kết & Khởi đầu mới",
    icon: "Award",
    accentColor: "indigo",
    grammarFocus: "Cấu trúc phản tư & Khẳng định tương lai: Looking back on the 30-day odyssey, I take pride in...",
    keywords: [
      { word: "milestone achievement", meaning: "cột mốc thành tựu vẻ vang", example: "Completing this 30-day speaking challenge represents an unforgettable milestone achievement." },
      { word: "transformative journey", meaning: "hành trình biến đổi ngoạn mục", example: "It evolved from a stressful chore into a deeply enjoyable, transformative journey." },
      { word: "consistency over perfection", meaning: "tính kiên trì quan trọng hơn sự hoàn hảo", example: "I now understand that daily consistency over perfection is the secret of fluency." },
      { word: "speak with unshakeable confidence", meaning: "nói tiếng Anh với sự tự tin vững chắc", example: "Practicing aloud every day empowered me to speak with unshakeable confidence." },
      { word: "maintain daily momentum", meaning: "duy trì đà rèn luyện hằng ngày", example: "My goal now is to maintain daily momentum and never let my speaking reflex decay." },
      { word: "expand linguistic boundaries", meaning: "mở rộng biên giới ngôn ngữ và tư duy", example: "Overcoming speech hesitation continually expands your linguistic boundaries." }
    ],
    questions: [
      {
        question: "How do you feel after conquering this 30-day IELTS Speaking challenge?",
        description: "initial fear on Day 1 → gradual compounding confidence → pride on Day 30",
        ideaFormula: ["Nỗi sợ và bỡ ngỡ Ngày 1 (Initial hesitation)", "Sự tích lũy kiên trì từng ngày (Compounding practice)", "Niềm tự hào và phong thái tự tin Ngày 30 (Triumph & Pride)"],
        bulletPoints: [
          "Nhớ lại ngày 1: ngại ghi âm, sợ nghe lại giọng mình, bí từ vựng và ấp úng.",
          "Sự chuyển biến: quen dần với việc nói to, biết áp dụng công thức triển khai ý A → B → C.",
          "Cảm xúc ngày 30: tự hào về sự kỷ luật bền bỉ, nhận thấy phản xạ phát âm trôi chảy rõ rệt."
        ],
        starters: [
          "Looking back from the vantage point of Day 30, I am filled with...",
          "On Day 1, I remember feeling extremely apprehensive about...",
          "Today, not only has my vocabulary expanded exponentially, but my speaking reflex feels..."
        ],
        sampleHighBand: "Reaching the finish line of this 30-day odyssey fills me with genuine pride. On Day 1, I felt self-conscious and hesitated repeatedly in front of the microphone. Today, I can structure spontaneous arguments fluidly using structured frameworks. Consistency has turned an intimidating hurdle into a daily passion."
      },
      {
        question: "Why is daily consistency infinitely more potent than raw talent in language acquisition?",
        description: "talent provides a head start → consistency builds neural pathways → permanent fluency",
        ideaFormula: ["Năng khiếu chỉ là điểm khởi đầu (Talent's limit)", "Tính kiên trì tạo liên kết nơ-ron (Neural conditioning)", "Sự lưu loát vĩnh cửu (Permanent fluency)"],
        bulletPoints: [
          "Năng khiếu mà lười biếng thì ngôn ngữ cũng sẽ mai một theo thời gian.",
          "Luyện tập 15-20 phút mỗi ngày giúp não bộ hình thành phản xạ tự nhiên không cần dịch.",
          "Kỷ luật là cầu nối biến ước mơ thành năng lực thực tế."
        ],
        starters: [
          "Raw talent may grant someone an enviable starting advantage, yet without consistency...",
          "Language acquisition is akin to muscle hypertrophy: daily stimulation reinforces...",
          "The ultimate differentiator between fluency and mediocrity is simply showing up every day to..."
        ],
        sampleHighBand: "Natural aptitude may give someone a fleeting head start, but daily consistency is the indisputable engine of true mastery. Spoken language requires muscle memory and subconscious neural conditioning. Dedicating fifteen focused minutes every single day builds permanent fluency that sporadic cramming can never rival."
      },
      {
        question: "How will you sustain and elevate your English fluency moving forward?",
        description: "concrete daily plan → audio shadow boxing → lifelong immersion",
        ideaFormula: ["Kế hoạch duy trì cụ thể (Actionable routine)", "Luyện tập đa kênh (Multi-channel immersion)", "Cam kết không ngừng nghỉ (Lifelong commitment)"],
        bulletPoints: [
          "Duy trì thói quen nói tiếng Anh tối thiểu 10 phút mỗi ngày (tự nói hoặc chat với AI).",
          "Tiếp tục nghe podcast quốc tế và luyện shadowing theo ngữ điệu người bản xứ.",
          "Xem tiếng Anh như một phần cuộc sống chứ không phải một môn thi tạm bợ."
        ],
        starters: [
          "Conquering Day 30 is not the finish line, but merely the prelude to...",
          "To safeguard my hard-earned momentum, my ongoing strategy consists of...",
          "I will treat English not as a fleeting exam subject, but as a lifelong window to..."
        ],
        sampleHighBand: "Conquering this 30-day milestone is not a finish line; it is the launchpad for lifelong mastery. Moving forward, I will maintain daily speaking momentum through continuous AI shadowing sessions and English podcast journaling. English is no longer just an exam syllabus—it has become the language of my thoughts."
      }
    ]
  }
];
