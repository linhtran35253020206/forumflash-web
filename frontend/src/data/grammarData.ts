import type { GrammarLesson } from '../types'

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'gram-a1-present-simple',
    level: 'A1',
    stageOrder: 1,
    order: 1,
    titleVi: 'Hiện tại đơn & Trạng từ tần suất',
    titleEn: 'Present Simple & Adverbs of Frequency',
    summaryVi: 'Cách diễn đạt thói quen hằng ngày, sự thật hiển nhiên và vị trí chuẩn của trạng từ tần suất.',
    summaryEn: 'Expressing daily habits, general truths, and exact placement of frequency adverbs.',
    durationMin: 4,
    sections: [
      {
        headingVi: '1. Cấu trúc cốt lõi',
        headingEn: '1. Core Structure',
        contentVi:
          'Thì Hiện tại đơn dùng cho thói quen lặp lại, lịch trình cố định và sự thật hiển nhiên. Với chủ ngữ ngôi thứ 3 số ít (He / She / It / Danh từ số ít), động từ thường thêm -s hoặc -es.',
        contentEn:
          'Use the Present Simple for repeated habits, fixed timetables, and universal facts. Add -s or -es to verbs after third-person singular subjects (He / She / It).',
        formula: '(+) S + V(s/es)   |   (-) S + do/does + not + V   |   (?) Do/Does + S + V?',
        examples: [
          {
            en: 'Mochi reviews ten flashcards every morning.',
            vi: 'Mochi ôn mười thẻ từ vựng vào mỗi buổi sáng.',
          },
          {
            en: 'Does the library open at 8:00 AM on Sundays?',
            vi: 'Thư viện có mở cửa lúc 8 giờ sáng Chủ nhật không?',
          },
        ],
      },
      {
        headingVi: '2. Vị trí Trạng từ tần suất',
        headingEn: '2. Position of Frequency Adverbs',
        contentVi:
          'Các trạng từ như always, usually, often, sometimes, rarely, never đứng TRƯỚC động từ thường nhưng đứng SAU động từ to be (am / is / are).',
        contentEn:
          'Adverbs like always, usually, often, sometimes, rarely, and never stand BEFORE main verbs, but AFTER the verb "to be" (am / is / are).',
        formula: 'S + [adv] + V_thường   |   S + am/is/are + [adv] + Adj/N',
        examples: [
          {
            en: 'She always carries a small vocabulary notebook.',
            vi: 'Cô ấy luôn mang theo một cuốn sổ từ vựng nhỏ.',
          },
          {
            en: 'He is never late for his English speaking club.',
            vi: 'Anh ấy không bao giờ đến muộn buổi câu lạc bộ nói tiếng Anh.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Tránh quên bỏ "-s/-es" ở động từ chính khi đã mượn trợ động từ "does / doesn’t" (Sai: She doesn’t likes -> Đúng: She doesn’t like).',
    commonMistakeEn:
      'Remember to use the base verb after "does / doesn’t" (Wrong: She doesn’t likes -> Right: She doesn’t like).',
    exercises: [
      {
        id: 'ex-a1-1',
        question: 'My brother ______ coffee in the evening because it keeps him awake.',
        options: ['rarely drink', 'rarely drinks', 'drinks rarely', 'doesn’t rarely drinks'],
        correctIndex: 1,
        explanationVi: 'Chủ ngữ số ít "My brother" cần động từ "drinks", và trạng từ tần suất "rarely" đứng trước động từ thường.',
        explanationEn: 'Singular subject "My brother" takes "drinks", with "rarely" placed before the main verb.',
      },
      {
        id: 'ex-a1-2',
        question: '______ your classmates ______ flashcards on their phones?',
        options: ['Does / study', 'Do / studies', 'Do / study', 'Are / study'],
        correctIndex: 2,
        explanationVi: '"Your classmates" là chủ ngữ số nhiều nên mượn trợ động từ "Do" + động từ nguyên mẫu "study".',
        explanationEn: 'Plural subject "your classmates" uses auxiliary "Do" + base verb "study".',
      },
      {
        id: 'ex-a1-3',
        question: 'Our morning lessons ______ enthusiastic and easy to follow.',
        options: ['always are', 'are always', 'do always', 'is always'],
        correctIndex: 1,
        explanationVi: 'Trạng từ tần suất "always" đứng SAU động từ to be ("are always").',
        explanationEn: 'Frequency adverbs come AFTER the verb to be ("are always").',
      },
    ],
  },
  {
    id: 'gram-a2-past-vs-perfect',
    level: 'A2',
    stageOrder: 2,
    order: 2,
    titleVi: 'Quá khứ đơn vs. Hiện tại hoàn thành',
    titleEn: 'Past Simple vs. Present Perfect',
    summaryVi: 'Phân biệt hành động đã khép lại có mốc thời gian cụ thể với trải nghiệm kéo dài đến hiện tại.',
    summaryEn: 'Distinguishing finished past actions with specific timestamps from ongoing or life experiences.',
    durationMin: 5,
    sections: [
      {
        headingVi: '1. Quá khứ đơn: Mốc thời gian đã khép lại',
        headingEn: '1. Past Simple: Finished Time Period',
        contentVi:
          'Dùng Quá khứ đơn khi hành động đã chấm dứt hoàn toàn tại một thời điểm xác định trong quá khứ (yesterday, last week, in 2023, two days ago).',
        contentEn:
          'Use Past Simple when an event happened and finished at a specific time in the past (yesterday, last week, in 2023, two days ago).',
        formula: 'S + V2/ed   (Dấu hiệu: yesterday, last ..., ... ago, in + năm quá khứ)',
        examples: [
          {
            en: 'We visited the ancient citadel in Hue last summer.',
            vi: 'Chúng tôi đã ghé thăm Kinh thành Huế vào mùa hè năm ngoái.',
          },
        ],
      },
      {
        headingVi: '2. Hiện tại hoàn thành: Cầu nối tới hiện tại',
        headingEn: '2. Present Perfect: Bridge to the Present',
        contentVi:
          'Dùng Hiện tại hoàn thành cho hành động bắt đầu ở quá khứ còn kéo dài đến nay (since / for), trải nghiệm chưa nêu rõ thời điểm (ever / never), hoặc việc vừa mới xảy ra để lại kết quả ở hiện tại (just / already / yet).',
        contentEn:
          'Use Present Perfect for actions continuing to now (since / for), life experiences without exact dates, or recent events with present results (just / already / yet).',
        formula: 'S + have/has + V3/ed   (Dấu hiệu: since + mốc, for + khoảng, already, yet, recently)',
        examples: [
          {
            en: 'I have learned over 200 new words on LexiArena so far.',
            vi: 'Tính đến nay tôi đã học được hơn 200 từ mới trên LexiArena.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Không dùng Hiện tại hoàn thành với mốc quá khứ đóng như "yesterday" hay "last night" (Sai: I have finished it yesterday -> Đúng: I finished it yesterday).',
    commonMistakeEn:
      'Never pair Present Perfect with finished time expressions like "yesterday" (Right: I finished it yesterday).',
    exercises: [
      {
        id: 'ex-a2-1',
        question: 'Linh ______ three English novels this year, and she is starting her fourth one today.',
        options: ['read', 'has read', 'reads', 'was reading'],
        correctIndex: 1,
        explanationVi: '"This year" là khoảng thời gian chưa kết thúc và cô ấy vẫn đang đọc tiếp cuốn thứ 4 -> dùng Hiện tại hoàn thành "has read".',
        explanationEn: '"This year" is an unfinished time frame connected to the present -> "has read".',
      },
      {
        id: 'ex-a2-2',
        question: 'Our flight ______ twenty minutes late yesterday evening because of fog.',
        options: ['has departed', 'departed', 'departs', 'have departed'],
        correctIndex: 1,
        explanationVi: 'Có mốc quá khứ xác định "yesterday evening" -> bắt buộc dùng Quá khứ đơn "departed".',
        explanationEn: '"Yesterday evening" is a specific finished time -> Past Simple "departed".',
      },
      {
        id: 'ex-a2-3',
        question: 'How long ______ you ______ your study buddy Minh?',
        options: ['did / know', 'have / known', 'are / knowing', 'do / knew'],
        correctIndex: 1,
        explanationVi: 'Hỏi khoảng thời gian kéo dài từ lúc quen tới nay ("How long") với động từ trạng thái "know" dùng "have you known".',
        explanationEn: '"How long" asking about duration up to now with stative verb "know" uses Present Perfect.',
      },
    ],
  },
  {
    id: 'gram-b1-conditionals',
    level: 'B1',
    stageOrder: 3,
    order: 3,
    titleVi: 'Câu điều kiện Loại 1, Loại 2 & Unless',
    titleEn: 'First & Second Conditionals and Unless',
    summaryVi: 'Làm chủ cách đặt giả thuyết có thật ở tương lai và giả định trái với hiện tại cùng cấu trúc Unless.',
    summaryEn: 'Mastering real future possibilities, unreal present hypotheses, and "unless" transformations.',
    durationMin: 6,
    sections: [
      {
        headingVi: '1. Loại 1 (Có thể xảy ra) vs. Loại 2 (Giả định trái hiện tại)',
        headingEn: '1. First (Real Future) vs. Second (Unreal Present)',
        contentVi:
          'Loại 1 diễn tả điều hoàn toàn có khả năng xảy ra ở hiện tại/tương lai. Loại 2 lùi một thì về Quá khứ đơn để diễn tả điều không có thật ở hiện tại hoặc lời khuyên ("If I were you...").',
        contentEn:
          'First Conditional expresses realistic outcomes. Second Conditional backshifts to Past Simple to express imaginary or unlikely present situations ("If I were you...").',
        formula: 'Type 1: If + S + V(s/es), S + will/can + V\nType 2: If + S + V2/ed (were), S + would/could + V',
        examples: [
          {
            en: 'If you review for 10 minutes tonight, you will remember 90% tomorrow.',
            vi: 'Nếu tối nay bạn ôn bài 10 phút, ngày mai bạn sẽ nhớ được 90%.',
          },
          {
            en: 'If I were you, I would focus on collocations rather than single words.',
            vi: 'Nếu tôi là bạn, tôi sẽ tập trung vào cụm từ cố định thay vì học từ đơn lẻ.',
          },
        ],
      },
      {
        headingVi: '2. Dùng "Unless" (= If ... not)',
        headingEn: '2. Using "Unless" (= If ... not)',
        contentVi:
          '"Unless" mang sẵn nghĩa phủ định ("Trừ khi / Nếu không..."), do đó mệnh đề ngay sau "Unless" dùng ở dạng KHẲNG ĐỊNH.',
        contentEn:
          '"Unless" already means "except if / if ... not", so the verb immediately following "unless" stays AFFIRMATIVE.',
        formula: 'Unless + S + V_khẳng_định, S + will + V',
        examples: [
          {
            en: 'Plants will wilt unless you water them regularly.',
            vi: 'Cây sẽ héo trừ khi bạn tưới nước đều đặn.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Tránh dùng phủ định kép sau "Unless" (Sai: Unless you don’t hurry -> Đúng: Unless you hurry) và tránh đặt "will/would" ngay trong mệnh đề "If".',
    commonMistakeEn:
      'Avoid double negatives after "unless" (Right: Unless you hurry) and avoid "will/would" inside the if-clause.',
    exercises: [
      {
        id: 'ex-b1-1',
        question: 'You won’t master pronunciation ______ you practice speaking out loud.',
        options: ['if', 'unless', 'because', 'despite'],
        correctIndex: 1,
        explanationVi: '"Bạn sẽ không làm chủ phát âm TRỪ KHI (unless) bạn luyện nói thành tiếng."',
        explanationEn: '"Unless" (= if you do not) fits the condition required to master pronunciation.',
      },
      {
        id: 'ex-b1-2',
        question: 'If public buses ______ more frequent in this district, fewer commuters would drive cars.',
        options: ['are', 'will be', 'were', 'have been'],
        correctIndex: 2,
        explanationVi: 'Mệnh đề chính có "would drive" -> Câu điều kiện loại 2, động từ to be chia "were" cho mọi ngôi.',
        explanationEn: 'Main clause "would drive" signals Second Conditional, requiring subjunctive "were".',
      },
      {
        id: 'ex-b1-3',
        question: 'If it ______ tomorrow morning, we will hold our reading session indoors.',
        options: ['will rain', 'rains', 'rained', 'would rain'],
        correctIndex: 1,
        explanationVi: 'Câu điều kiện loại 1: mệnh đề If chia Hiện tại đơn "rains" (không dùng will rain).',
        explanationEn: 'First Conditional takes Present Simple "rains" in the if-clause.',
      },
    ],
  },
  {
    id: 'gram-b2-passive-causative',
    level: 'B2',
    stageOrder: 4,
    order: 4,
    titleVi: 'Bị động tường thuật & Cấu trúc nhờ vả',
    titleEn: 'Impersonal Passive & Causative Structures',
    summaryVi: 'Nâng cấp văn phong IELTS Writing với bị động khách quan và cấu trúc Have/Get something done.',
    summaryEn: 'Elevating academic IELTS style with impersonal passive reporting and causative constructions.',
    durationMin: 6,
    sections: [
      {
        headingVi: '1. Bị động tường thuật khách quan (Impersonal Passive)',
        headingEn: '1. Impersonal Passive Reporting',
        contentVi:
          'Trong văn viết học thuật (IELTS Writing Task 2), thay vì viết "People believe that...", hãy dùng cấu trúc bị động khách quan để câu văn trang trọng và thuyết phục hơn.',
        contentEn:
          'In academic essays, replace informal "People say/believe..." with impersonal passive structures for greater formality and objectivity.',
        formula: 'Cách 1: It + is believed/reported + that + S + V\nCách 2: S + is believed/reported + to V (hiện tại) / to have V3/ed (quá khứ)',
        examples: [
          {
            en: 'Early childhood reading is widely believed to foster long-term creativity.',
            vi: 'Việc đọc sách từ nhỏ được tin rộng rãi là giúp nuôi dưỡng óc sáng tạo lâu dài.',
          },
          {
            en: 'The ancient temple is thought to have been built in the 14th century.',
            vi: 'Ngôi đền cổ được cho là đã được xây dựng vào thế kỷ 14.',
          },
        ],
      },
      {
        headingVi: '2. Cấu trúc nhờ vả (Causative Form)',
        headingEn: '2. Causative Have / Get',
        contentVi:
          'Dùng khi chủ ngữ sắp xếp hoặc thuê người khác thực hiện công việc cho mình.',
        contentEn:
          'Use causative forms when arranging for someone else to perform a service for you.',
        formula: 'Bị động: have / get + something + V3/ed\nChủ động: have + someone + V_bare   |   get + someone + to V',
        examples: [
          {
            en: 'We had our solar panels installed before the rainy season.',
            vi: 'Chúng tôi đã thuê thợ lắp đặt các tấm pin mặt trời trước mùa mưa.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Phân biệt kỹ "have someone DO" (V nguyên mẫu không to) nhưng "get someone TO DO" (có to); còn khi đi với vật ở dạng bị động cả hai đều cộng V3/ed!',
    commonMistakeEn:
      'Note the active contrast: "have someone DO" (bare infinitive) vs. "get someone TO DO" (to-infinitive), while passive always uses past participle V3/ed.',
    exercises: [
      {
        id: 'ex-b2-1',
        question: 'Urban green spaces are known ______ mental stress among city residents.',
        options: ['reducing', 'to reduce', 'reduce', 'that reduce'],
        correctIndex: 1,
        explanationVi: 'Bị động kép diễn tả sự thật ở hiện tại: S + are known + to V ("to reduce").',
        explanationEn: 'Personal passive reporting a general truth uses "are known + to-infinitive" ("to reduce").',
      },
      {
        id: 'ex-b2-2',
        question: 'Before submitting her thesis, Lan had a senior editor ______ the bibliography.',
        options: ['proofread', 'to proofread', 'proofreading', 'proofreads'],
        correctIndex: 0,
        explanationVi: 'Cấu trúc nhờ vả chủ động với người: have + someone + V nguyên mẫu ("proofread").',
        explanationEn: 'Active causative with "have": have + person + bare infinitive ("proofread").',
      },
      {
        id: 'ex-b2-3',
        question: 'The municipality got the polluted canal ______ up within six months.',
        options: ['clean', 'to clean', 'cleaned', 'cleaning'],
        correctIndex: 2,
        explanationVi: 'Cấu trúc nhờ vả bị động với vật ("the polluted canal"): get + something + V3/ed ("cleaned").',
        explanationEn: 'Passive causative with an object ("the polluted canal"): get + object + past participle ("cleaned").',
      },
    ],
  },
  {
    id: 'gram-c1-participle-clauses',
    level: 'C1',
    stageOrder: 5,
    order: 5,
    titleVi: 'Mệnh đề quan hệ rút gọn & Mệnh đề phân từ',
    titleEn: 'Reduced Relative & Participle Clauses',
    summaryVi: 'Cô đọng câu phức dài thành cấu trúc súc tích, giàu nhịp điệu học thuật với V-ing, V3/ed và To-V.',
    summaryEn: 'Condensing complex sentences into concise, high-scoring academic prose using V-ing, V3/ed, and To-V.',
    durationMin: 7,
    sections: [
      {
        headingVi: '1. Rút gọn Mệnh đề quan hệ (V-ing / V3-ed / To-V)',
        headingEn: '1. Reducing Relative Clauses',
        contentVi:
          'Bỏ đại từ quan hệ (who/which/that) và biến đổi động từ: dùng V-ing nếu mang nghĩa chủ động, dùng V3/ed nếu mang nghĩa bị động, và dùng To-V sau số thứ tự (the first, the second, the only, the best...).',
        contentEn:
          'Omit the relative pronoun: use V-ing for active meaning, V3/ed for passive meaning, and to-infinitive after ordinals/superlatives (the first, the only, the best).',
        formula: 'Chủ động: N + V-ing   |   Bị động: N + V3/ed   |   Số thứ tự: the first/only + N + to V',
        examples: [
          {
            en: 'Students using spaced repetition retain vocabulary twice as long.',
            vi: 'Học viên sử dụng phương pháp lặp lại ngắt quãng nhớ từ vựng lâu gấp đôi. (= who use)',
          },
          {
            en: 'Policies designed to curb emissions require public support.',
            vi: 'Các chính sách được thiết kế để cắt giảm khí thải cần sự ủng hộ của cộng đồng. (= which are designed)',
          },
        ],
      },
      {
        headingVi: '2. Mệnh đề phân từ đồng chủ ngữ',
        headingEn: '2. Adverbial Participle Clauses',
        contentVi:
          'Khi hai vế câu có CÙNG CHỦ NGỮ, vế chỉ thời gian/nguyên nhân có thể rút gọn thành V-ing (chủ động), V3/ed (bị động), hoặc Having + V3/ed (nhấn mạnh hành động hoàn tất trước).',
        contentEn:
          'When both clauses share the SAME SUBJECT, condense the adverbial clause into V-ing (active), V3/ed (passive), or Having + V3/ed (completed prior action).',
        formula: 'Having + V3/ed, S + V_chính   (Cảnh báo: Hai vế phải cùng chủ ngữ!)',
        examples: [
          {
            en: 'Having scrutinized all archival records, the historian published her findings.',
            vi: 'Sau khi đã thẩm định kỹ mọi hồ sơ lưu trữ, nhà sử học công bố kết quả nghiên cứu.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Lỗi "Dangling Participle" (Lệch chủ ngữ): "Walking down the street, the trees looked green" là SAI vì cây không thể đi bộ! Chủ ngữ sau dấu phẩy phải là người thực hiện hành động.',
    commonMistakeEn:
      'Avoid dangling participles! The subject right after the comma must actually match the participle’s implied actor.',
    exercises: [
      {
        id: 'ex-c1-1',
        question: '______ by independent laboratories, the vaccine received regulatory approval.',
        options: ['Verifying', 'Having verified', 'Verified', 'To verify'],
        correctIndex: 2,
        explanationVi: 'Chủ ngữ là "the vaccine" chịu tác động bị động ("Được kiểm chứng bởi các phòng thí nghiệm độc lập") -> dùng V3/ed "Verified".',
        explanationEn: 'Subject "the vaccine" is passive ("After being verified by labs") -> past participle "Verified".',
      },
      {
        id: 'ex-c1-2',
        question: 'Marie Curie remains the only scientist ______ Nobel Prizes in two distinct scientific fields.',
        options: ['winning', 'won', 'to win', 'who winning'],
        correctIndex: 2,
        explanationVi: 'Sau cụm từ có "the only + danh từ" dùng rút gọn bằng "to V" (hoặc to have V3/ed) -> "to win".',
        explanationEn: 'After "the only + noun", reduce the relative clause with a to-infinitive ("to win").',
      },
      {
        id: 'ex-c1-3',
        question: '______ the dataset thoroughly, the analysts identified three unexpected anomalies.',
        options: ['Examined', 'Having examined', 'Being examined', 'To be examined'],
        correctIndex: 1,
        explanationVi: 'Các nhà phân tích chủ động kiểm tra xong tập dữ liệu trước rồi mới phát hiện điểm bất thường -> "Having examined".',
        explanationEn: 'Active prior completion by "the analysts" uses perfect participle "Having examined".',
      },
    ],
  },
  {
    id: 'gram-c1plus-nominalization-hedging',
    level: 'C1',
    stageOrder: 6,
    order: 6,
    titleVi: 'Danh từ hóa & Ngôn ngữ Khách quan (Hedging Band 8.5)',
    titleEn: 'Nominalization & Academic Hedging (Band 8.0–8.5)',
    summaryVi: 'Biến mệnh đề dài thành cụm danh từ học thuật súc tích và tránh lỗi tuyệt đối hóa trong Writing Task 2.',
    summaryEn: 'Transforming wordy clauses into dense academic noun phrases and nuanced hedging.',
    durationMin: 7,
    sections: [
      {
        headingVi: '1. Danh từ hóa (Nominalization) nâng tầm học thuật',
        headingEn: '1. Academic Nominalization',
        contentVi:
          'Thay vì dùng quá nhiều đại từ nhân xưng và động từ thông thường ("Because people move to cities fast..."), hãy chuyển hành động/tính chất thành Cụm danh từ trung tâm để câu văn cô đọng, khách quan chuẩn Band 8.0+.',
        contentEn:
          'Convert conversational verb/adjective clauses into dense academic noun phrases to raise lexical density and objectivity.',
        formula: 'Mệnh đề (Because S + V + Adv)  →  Cụm danh từ (Adj + Nominalized Noun + of + N)',
        examples: [
          {
            en: 'Rapid urban migration places immense strain on municipal infrastructure.',
            vi: 'Làn sóng di cư đô thị nhanh chóng đặt áp lực lớn lên cơ sở hạ tầng thành phố.',
          },
          {
            en: 'The proliferation of short-form videos has reshaped adolescent attention spans.',
            vi: 'Sự bùng nổ của video ngắn đã định hình lại khả năng tập trung của thanh thiếu niên.',
          },
        ],
      },
      {
        headingVi: '2. Ngôn ngữ Khách quan & Nhượng bộ (Hedging)',
        headingEn: '2. Academic Hedging & Concession',
        contentVi:
          'Giám khảo IELTS trừ điểm nặng các nhận định vơ đũa cả nắm (100%, everybody, always). Hãy dùng động từ khuyết thiếu (may, tend to), trạng từ (arguably, ostensibly) và cấu trúc Nhượng bộ (Granted, ...; nevertheless, ...).',
        contentEn:
          'Avoid sweeping generalizations. Use modal verbs (may, tend to), cautious adverbs (arguably), and concessive transitions (Granted, ...; nevertheless, ...).',
        formula: 'Granted / Admittedly + [Ý nhượng bộ]; nevertheless + [Luận điểm phản biện + tend to / may]',
        examples: [
          {
            en: 'Granted, tuition subsidies require substantial funding; nevertheless, they tend to yield long-term economic dividends.',
            vi: 'Đành rằng trợ cấp học phí đòi hỏi ngân sách lớn; tuy nhiên, chúng có xu hướng mang lại lợi ích kinh tế dài hạn.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Tránh lạm dụng danh từ hóa đến mức câu tối nghĩa, và tuyệt đối không viết "It is undeniable truth that everyone..." trong bài nghị luận học thuật.',
    commonMistakeEn:
      'Avoid over-nominalizing simple ideas into jargon, and never use absolute claims like "undeniable truth for everyone".',
    exercises: [
      {
        id: 'ex-c1p-1',
        question: '______ of renewable energy grids requires coordinated long-term fiscal investment.',
        options: [
          'Because governments expand',
          'The rapid expansion',
          'Expanding rapidly',
          'People rapidly expand',
        ],
        correctIndex: 1,
        explanationVi: 'Cần một cụm danh từ học thuật (Nominalization) làm chủ ngữ đi với giới từ "of" và động từ số ít "requires" -> "The rapid expansion".',
        explanationEn: 'Nominalized subject phrase before "of ... requires" -> "The rapid expansion".',
      },
      {
        id: 'ex-c1p-2',
        question: 'Unregulated algorithmic feeds ______ polarize public discourse rather than fostering dialogue.',
        options: ['100% always', 'tend to', 'must definitely', 'never can'],
        correctIndex: 1,
        explanationVi: '"Tend to" (có xu hướng) là cấu trúc Hedging chuẩn mực giúp luận điểm khách quan, thuyết phục ở Band 8.0–8.5.',
        explanationEn: '"Tend to" expresses measured academic hedging rather than an extreme absolute.',
      },
      {
        id: 'ex-c1p-3',
        question: '______, remote work reduces commuting stress; nevertheless, it may erode spontaneous team mentorship.',
        options: ['Granted', 'Despite', 'Because', 'Unless'],
        correctIndex: 0,
        explanationVi: '"Granted," đứng đầu câu độc lập dùng để mở ý nhượng bộ sắc sảo trước khi phản biện bằng "; nevertheless,".',
        explanationEn: '"Granted," introduces a concise concessive clause paired with "; nevertheless,".',
      },
    ],
  },
  {
    id: 'gram-c2-inversion-cleft',
    level: 'C2',
    stageOrder: 7,
    order: 7,
    titleVi: 'Đảo ngữ học thuật & Câu chẻ nhấn mạnh',
    titleEn: 'Academic Inversion & Cleft Sentences',
    summaryVi: 'Đỉnh cao ngữ pháp Band 8.0–9.0: Đảo ngữ với trạng từ phủ định/giới hạn và câu chẻ tạo điểm nhấn lập luận.',
    summaryEn: 'Band 8.0–9.0 mastery: Negative/restrictive inversion and cleft constructions for rhetorical emphasis.',
    durationMin: 8,
    sections: [
      {
        headingVi: '1. Đảo ngữ với cụm phủ định & giới hạn đầu câu',
        headingEn: '1. Negative & Restrictive Inversion',
        contentVi:
          'Khi đặt các trạng từ mang sắc thái phủ định hoặc giới hạn (Not only, Seldom, Rarely, Little, Under no circumstances, Only by + V-ing...) lên đầu câu để nhấn mạnh, ta đảo trợ động từ lên trước chủ ngữ giống câu hỏi.',
        contentEn:
          'Fronting negative or restrictive adverbials (Not only, Seldom, Little, Under no circumstances, Only by + V-ing) triggers subject-auxiliary inversion.',
        formula: '[Negative/Only phrase] + Auxiliary (do/does/did/have/can/should) + S + V',
        examples: [
          {
            en: 'Seldom have linguists observed such rapid lexical evolution.',
            vi: 'Hiếm khi nào các nhà ngôn ngữ học quan sát thấy sự biến đổi từ vựng nhanh đến vậy.',
          },
          {
            en: 'Only by nurturing daily curiosity can learners achieve genuine mastery.',
            vi: 'Chỉ bằng cách nuôi dưỡng trí tò mò mỗi ngày, người học mới đạt tới sự tinh thông thực thụ.',
          },
        ],
      },
      {
        headingVi: '2. Câu chẻ nhấn mạnh (It-Cleft & What-Cleft)',
        headingEn: '2. It-Clefts & Pseudo-Clefts (What-Clefts)',
        contentVi:
          'Câu chẻ giúp dồn tiêu điểm thông tin vào đúng nhân tố quan trọng nhất trong đoạn lập luận.',
        contentEn:
          'Cleft sentences spotlight the exact driver or contrast in an analytical paragraph.',
        formula: 'It is/was + [Thành phần nhấn mạnh] + that/who + ...\nWhat + S + V + is/was + (to) V / Noun clause',
        examples: [
          {
            en: 'What distinguishes expert writers is their command of subtle collocations.',
            vi: 'Điều làm nên sự khác biệt của những cây bút xuất sắc chính là khả năng làm chủ các cụm từ tinh tế.',
          },
        ],
      },
    ],
    commonMistakeVi:
      'Với "Only after / Only when / Only if + mệnh đề phụ", KHÔNG đảo ngữ ở mệnh đề phụ ngay sau Only, mà ĐẢO NGỮ Ở MỆNH ĐỀ CHÍNH phía sau!',
    commonMistakeEn:
      'With "Only after / Only when + clause", do NOT invert inside the subordinate clause—invert the MAIN clause that follows!',
    exercises: [
      {
        id: 'ex-c2-1',
        question: 'Under no circumstances ______ confidential participant data without explicit consent.',
        options: [
          'researchers should disclose',
          'should researchers disclose',
          'disclose researchers should',
          'researchers disclose',
        ],
        correctIndex: 1,
        explanationVi: '"Under no circumstances" đứng đầu câu kích hoạt đảo ngữ: should + S (researchers) + V nguyên mẫu (disclose).',
        explanationEn: 'Fronted "Under no circumstances" requires inversion: "should researchers disclose".',
      },
      {
        id: 'ex-c2-2',
        question: 'Only when the longitudinal study concluded ______ the full impact of micro-learning.',
        options: [
          'did educators grasp',
          'educators grasped',
          'did educators grasped',
          'grasped educators',
        ],
        correctIndex: 0,
        explanationVi: 'Sau mệnh đề "Only when the longitudinal study concluded", mệnh đề chính phải đảo ngữ ở Quá khứ đơn: "did educators grasp".',
        explanationEn: 'After "Only when + subordinate clause", the main clause inverts: "did educators grasp".',
      },
      {
        id: 'ex-c2-3',
        question: 'Little ______ that their modest prototype would reshape educational technology.',
        options: ['they realized', 'did they realize', 'realized they', 'were they realize'],
        correctIndex: 1,
        explanationVi: '"Little" mang nghĩa phủ định ("Họ hầu như không nhận ra rằng...") đứng đầu câu -> đảo ngữ "did they realize".',
        explanationEn: 'Restrictive "Little" at the beginning of a sentence triggers inversion: "did they realize".',
      },
    ],
  },
]
