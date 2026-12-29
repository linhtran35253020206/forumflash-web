package com.forumflash.config;

import com.forumflash.entity.RoadmapStage;
import com.forumflash.entity.VocabCardEntity;
import com.forumflash.entity.VocabDeckEntity;

import java.util.ArrayList;
import java.util.List;

public class CurriculumSeedData {

    public record DeckSeed(
            String slug,
            String stageCode,
            String bandRange,
            String level,
            String category,
            String titleVi,
            String titleEn,
            String descVi,
            String descEn,
            String color,
            List<CardSeed> cards
    ) {}

    public record CardSeed(
            String word,
            String pos,
            String ipa,
            String meaningVi,
            String meaningEn,
            String exampleEn,
            String exampleVi,
            String collocations,
            String paraphraseChain,
            String level,
            String bandTag
    ) {}

    public static List<RoadmapStage> buildStages() {
        List<RoadmapStage> list = new ArrayList<>();

        list.add(stage("stage-1-foundation", 1, "0-3.5", "A1",
                "Chặng 1: Khởi tạo Gốc rễ & Phản xạ Âm thanh",
                "Stage 1: Root Foundation & Phonetic Reflex",
                "Xây gốc phát âm IPA, từ vựng sinh hoạt cốt lõi và khung câu đơn chuẩn xác cho người mới bắt đầu.",
                "Master IPA pronunciation, everyday survival vocabulary, and accurate simple sentence structures.",
                "Chiến thuật Học thuật LexiArena: Học theo phiên ngắn 5–10 phút (Micro-learning). Tuyệt đối không học từ chết — luôn đọc to câu ví dụ để gắn từ với âm thanh và ngữ cảnh thực tế.",
                "Nắm vững 44 âm IPA & trọng âm từ | Làm chủ 300+ từ vựng giao tiếp đời sống | Viết đúng câu đơn Hiện tại & Quá khứ không sai chia động từ",
                "from-emerald-500 to-teal-600", 350));

        list.add(stage("stage-2-pre-ielts", 2, "3.5-4.5", "A2",
                "Chặng 2: Xây nền Ngữ cảnh & Chính tả Listening",
                "Stage 2: Contextual Fluency & Listening Spelling",
                "Mở rộng vốn từ du lịch, sức khỏe, học tập và diệt sạch lỗi chính tả trong IELTS Listening Part 1.",
                "Expand lifestyle vocabulary and eliminate spelling mistakes in IELTS Listening Part 1.",
                "Chiến thuật Học thuật LexiArena: Rèn phản xạ Nghe – Chép chính tả (Dictation) với tên riêng, số liệu, địa danh và lịch trình để lấy trọn điểm phần dễ nhất của bài thi Listening.",
                "Nghe – điền từ chuẩn xác 90% IELTS Listening Part 1 | Phân biệt rõ Quá khứ đơn & Hiện tại hoàn thành | Bắt đầu viết đoạn văn ngắn 4–5 câu mạch lạc",
                "from-sky-500 to-cyan-600", 550));

        list.add(stage("stage-3-stepping-stone", 3, "4.5-5.5", "B1",
                "Chặng 3: Khung Câu phức & Biểu đồ Writing Task 1",
                "Stage 3: Complex Sentences & Task 1 Data Lexicon",
                "Chuyển mình sang tiếng Anh học thuật: làm chủ từ vựng xu hướng biểu đồ và cách nối câu phức logic.",
                "Transition into academic English: command chart trend vocabulary and logical complex sentences.",
                "Chiến thuật Học thuật LexiArena: Nắm chắc bộ động từ – trạng từ mô tả xu hướng (increase gradually, plummet, fluctuate) và bắt đầu luyện kỹ thuật Paraphrase mở bài Writing.",
                "Mô tả chính xác mọi dạng biểu đồ IELTS Writing Task 1 | Sử dụng linh hoạt mệnh đề quan hệ & câu điều kiện | Nghe hiểu hội thoại học tập Listening Part 2–3",
                "from-amber-500 to-orange-600", 850));

        list.add(stage("stage-4-academic-core", 4, "6.0-6.5", "B2",
                "Chặng 4: Bứt phá Collocations & Phá bẫy Distractors",
                "Stage 4: Academic Collocations & Distractor Mastery",
                "Chinh phục các chủ đề lớn trong IELTS (Môi trường, Đô thị, Y tế, Xã hội) bằng hệ thống Collocations chuẩn xác.",
                "Tackle major IELTS topics (Environment, Cities, Healthcare, Society) using natural academic collocations.",
                "Chiến thuật Học thuật LexiArena: Điểm 6.5 nằm ở Collocations (cụm từ đi tự nhiên với nhau) chứ không phải từ hiếm. Trong Listening, tập trung bắt tín hiệu đổi ý (however, actually, on second thought).",
                "Sử dụng tự nhiên 120+ Academic Collocations chủ đề xã hội | Viết bài luận Task 2 đủ 4 đoạn có luận điểm chặt chẽ | Vượt qua bẫy gây nhiễu trong Listening Part 2 & 3",
                "from-teal-500 to-emerald-700", 1200));

        list.add(stage("stage-5-academic-advanced", 5, "7.0-7.5", "C1",
                "Chặng 5: Chuỗi Paraphrasing Vàng & Mệnh đề Cô đọng",
                "Stage 5: Golden Paraphrasing Chains & Concise Clauses",
                "Nâng tầm lập luận với chuỗi từ đồng nghĩa phân tầng sắc thái và ngữ pháp cô đọng chuẩn Band 7.5.",
                "Elevate arguments with nuanced synonym chains and concise participle structures for Band 7.5.",
                "Chiến thuật Học thuật LexiArena: Tránh lỗi 'dùng từ đao to búa lớn nhưng sai ngữ cảnh'. Hãy học theo chuỗi Paraphrase chuẩn sắc thái (reduce -> alleviate -> mitigate; cause -> trigger -> precipitate).",
                "Phản xạ Paraphrase tức thì cho cả 4 kỹ năng | Cô đọng câu dài bằng Mệnh đề phân từ (V-ing / V3) | Bắt trọn từ khóa học thuật bài giảng Listening Part 4",
                "from-violet-500 to-indigo-600", 1800));

        list.add(stage("stage-6-high-band", 6, "8.0-8.5", "C1",
                "Chặng 6: Tư duy Phản biện & Ngôn ngữ Tinh chuẩn",
                "Stage 6: Critical Counter-Argument & Precision Register",
                "Làm chủ sắc thái khách quan (Hedging), Danh từ hóa (Nominalization) và từ vựng Kinh tế – Tâm lý – Chính sách.",
                "Command academic hedging, nominalization, and high-register lexicon across Economics, Policy, and Psychology.",
                "Chiến thuật Học thuật LexiArena: Bài viết 8.0+ thắng ở tư duy sắc bén, lập luận phản biện (Counter-argument) không tuyệt đối hóa và lựa chọn từ đúng sắc thái học thuật.",
                "Viết Task 2 có đoạn Nhượng bộ – Phản biện sắc sảo | Ứng dụng Danh từ hóa nâng độ trang trọng học thuật | Đạt 37–39/40 câu đúng IELTS Listening & Reading",
                "from-fuchsia-600 to-purple-700", 2500));

        list.add(stage("stage-7-mastery-9plus", 7, "9.0+", "C2",
                "Chặng 7: Đỉnh cao Tinh hoa Học thuật IELTS 9.0+ (LexiArena Mastery)",
                "Stage 7: IELTS 9.0+ Academic Mastery (LexiArena Signature)",
                "Đạt độ tự nhiên, uyên bác và chuẩn xác tuyệt đối như học giả bản xứ ở cả Từ vựng trừu tượng và Đảo ngữ học thuật.",
                "Achieve effortless native-scholarly precision in abstract lexicon, rhetorical inversion, and stylistic nuance.",
                "Chiến thuật Học thuật LexiArena (9.0 IELTS): Đỉnh cao 9.0 không phải viết câu rối rắm, mà là sự trong sáng, chính xác tuyệt đối về ngữ nghĩa (Lexical Precision) kết hợp nhịp điệu câu biến hóa tự nhiên.",
                "Làm chủ từ vựng C2 trừu tượng đa tầng nghĩa | Triển khai Đảo ngữ & Câu chẻ nhấn mạnh mượt mà không gượng ép | Chinh phục trọn vẹn mục tiêu IELTS 8.5 – 9.0+",
                "from-rose-500 to-pink-600", 3500));

        return list;
    }

    private static RoadmapStage stage(
            String code, int order, String band, String cefr,
            String titleVi, String titleEn, String descVi, String descEn,
            String tipVi, String milestonesVi, String gradient, int words
    ) {
        RoadmapStage s = new RoadmapStage();
        s.setCode(code);
        s.setStageOrder(order);
        s.setBandRange(band);
        s.setCefrMapping(cefr);
        s.setTitleVi(titleVi);
        s.setTitleEn(titleEn);
        s.setDescriptionVi(descVi);
        s.setDescriptionEn(descEn);
        s.setStrategyTipVi(tipVi);
        s.setMilestonesVi(milestonesVi);
        s.setAccentGradient(gradient);
        s.setTargetWordCount(words);
        return s;
    }

    public static List<DeckSeed> buildDecks() {
        List<DeckSeed> decks = new ArrayList<>();

        // === STAGE 1: 0-3.5 (A1) ===
        decks.add(new DeckSeed("lx-s1-daily", "stage-1-foundation", "0-3.5", "A1", "LexiArena Core",
                "Giao tiếp & Nhịp sống hằng ngày", "Daily Routines & Core Contexts",
                "Từ vựng nền tảng mở đầu lộ trình LexiArena giúp mô tả thói quen, lịch trình và sinh hoạt.",
                "Foundational LexiArena words for daily schedules, habits, and everyday conversations.",
                "emerald", List.of(
                card("schedule", "n.", "/ˈskedʒ.uːl/", "lịch trình, thời gian biểu", "a plan of activities and when they will happen",
                        "I check my study schedule every morning over breakfast.", "Tôi kiểm tra lịch học của mình mỗi sáng trong bữa điểm tâm.",
                        "tight schedule | ahead of schedule | daily schedule", "plan -> timetable -> schedule", "A1", "Band 0-3.5"),
                card("habit", "n.", "/ˈhæb.ɪt/", "thói quen", "something that you do often and regularly",
                        "Reviewing flashcards for ten minutes a day is a great habit.", "Ôn thẻ từ 10 phút mỗi ngày là một thói quen tuyệt vời.",
                        "build a habit | healthy habit | break a habit", "routine -> custom -> habit", "A1", "Band 0-3.5"),
                card("prepare", "v.", "/prɪˈper/", "chuẩn bị", "to make something or yourself ready",
                        "She prepares her notebook carefully before every online lesson.", "Cô ấy chuẩn bị sổ tay cẩn thận trước mỗi buổi học trực tuyến.",
                        "prepare for an exam | well-prepared", "get ready -> prepare -> arrange", "A1", "Band 0-3.5"),
                card("confident", "adj.", "/ˈkɑːn.fə.dənt/", "tự tin", "feeling sure about your ability to succeed",
                        "Practicing aloud every day makes me confident when speaking English.", "Luyện đọc to mỗi ngày giúp tôi tự tin khi nói tiếng Anh.",
                        "feel confident | confident speaker", "sure -> confident -> self-assured", "A1", "Band 0-3.5"),
                card("improve", "v.", "/ɪmˈpruːv/", "cải thiện, nâng cao", "to get better or make something better",
                        "Listening to short podcasts helps improve my pronunciation.", "Nghe podcast ngắn giúp cải thiện phát âm của tôi.",
                        "improve skills | room for improvement", "make better -> improve -> enhance", "A1", "Band 0-3.5"),
                card("comfortable", "adj.", "/ˈkʌm.fə.tə.bəl/", "thoải mái, dễ chịu", "providing physical ease and relaxation",
                        "A quiet desk helps me stay comfortable and focused.", "Một chiếc bàn yên tĩnh giúp tôi thấy thoải mái và tập trung.",
                        "feel comfortable | comfortable environment", "cozy -> comfortable -> pleasant", "A1", "Band 0-3.5"),
                card("regularly", "adv.", "/ˈreɡ.jə.lɚ.li/", "đều đặn, thường xuyên", "at uniform intervals or often",
                        "Students who revise vocabulary regularly remember words three times longer.", "Học viên ôn từ đều đặn nhớ từ lâu gấp ba lần.",
                        "exercise regularly | review regularly", "often -> regularly -> consistently", "A1", "Band 0-3.5"),
                card("neighborhood", "n.", "/ˈneɪ.bɚ.hʊd/", "khu phố, vùng lân cận", "a district or community within a town or city",
                        "There is a peaceful public library in my neighborhood.", "Có một thư viện công cộng yên bình trong khu phố của tôi.",
                        "quiet neighborhood | friendly neighborhood", "local area -> neighborhood -> district", "A1", "Band 0-3.5")
        )));

        decks.add(new DeckSeed("lx-s1-foundation", "stage-1-foundation", "0-3.5", "A1", "Sentence Building",
                "Động từ & Tính từ Cốt lõi Mở câu", "Essential Verbs & Adjectives",
                "Bộ động từ và tính từ tần suất cao giúp đặt câu đơn mạch lạc trong Speaking Part 1.",
                "High-frequency verbs and adjectives to build natural Speaking Part 1 sentences.",
                "teal", List.of(
                card("achieve", "v.", "/əˈtʃiːv/", "đạt được, giành được", "to successfully reach a desired goal by effort",
                        "With daily effort, anyone can achieve a solid foundation in English.", "Với nỗ lực mỗi ngày, ai cũng có thể đạt nền tảng tiếng Anh vững chắc.",
                        "achieve a goal | achieve success", "get -> reach -> achieve", "A1", "Band 3.5"),
                card("essential", "adj.", "/ɪˈsen.ʃəl/", "thiết yếu, vô cùng quan trọng", "completely necessary and extremely important",
                        "Clear pronunciation is essential for effective communication.", "Phát âm rõ ràng là điều thiết yếu để giao tiếp hiệu quả.",
                        "essential skill | play an essential role", "important -> vital -> essential", "A1", "Band 3.5"),
                card("concentrate", "v.", "/ˈkɑːn.sən.treɪt/", "tập trung", "to direct all your attention toward one activity",
                        "I turn off phone notifications so I can concentrate on writing.", "Tôi tắt thông báo điện thoại để có thể tập trung luyện viết.",
                        "concentrate on work | hard to concentrate", "focus -> concentrate -> immerse", "A1", "Band 3.5"),
                card("encourage", "v.", "/ɪnˈkɝː.ɪdʒ/", "khuyến khích, động viên", "to give someone support, courage, or hope",
                        "Our teacher always encourages us to learn from mistakes.", "Giáo viên luôn khuyến khích chúng tôi học hỏi từ lỗi sai.",
                        "encourage students | strongly encourage", "support -> encourage -> motivate", "A1", "Band 3.5"),
                card("convenient", "adj.", "/kənˈviː.ni.ənt/", "thuận tiện, tiện lợi", "fitting in well with a person's needs and time",
                        "Studying flashcards on mobile is convenient during bus rides.", "Học flashcard trên điện thoại rất tiện lợi khi đi xe buýt.",
                        "convenient location | convenient time", "easy -> handy -> convenient", "A1", "Band 3.5"),
                card("organize", "v.", "/ˈɔːr.ɡə.naɪz/", "sắp xếp, tổ chức", "to arrange systematically in order",
                        "She organizes new words by topic rather than alphabetically.", "Cô ấy sắp xếp từ mới theo chủ đề thay vì theo bảng chữ cái.",
                        "organize ideas | well-organized essay", "arrange -> organize -> structure", "A1", "Band 3.5"),
                card("curious", "adj.", "/ˈkjʊr.i.əs/", "tò mò, ham học hỏi", "eager to know or learn something",
                        "Children are naturally curious about how the world works.", "Trẻ em bẩm sinh tò mò về cách thế giới vận hành.",
                        "curious about science | curious mind", "interested -> curious -> inquisitive", "A1", "Band 3.5"),
                card("memorable", "adj.", "/ˈmem.ər.ə.bəl/", "đáng nhớ", "worth remembering because it is special",
                        "My first trip to Da Lat was a truly memorable experience.", "Chuyến đi Đà Lạt đầu tiên của tôi thực sự là một trải nghiệm đáng nhớ.",
                        "memorable trip | memorable moment", "special -> unforgettable -> memorable", "A1", "Band 3.5")
        )));

        // === STAGE 2: 3.5-4.5 (A2) ===
        decks.add(new DeckSeed("lx-s2-listening-s1", "stage-2-pre-ielts", "3.5-4.5", "A2", "IELTS Listening",
                "Từ vựng Sống còn IELTS Listening Part 1", "Survival Spelling for Listening Part 1",
                "Những từ dễ viết sai chính tả nhất trong phần điền biểu mẫu IELTS Listening Section 1.",
                "Most frequently misspelled words in IELTS Listening Section 1 form-completion tasks.",
                "sky", List.of(
                card("accommodation", "n.", "/əˌkɑː.məˈdeɪ.ʃən/", "chỗ ở, nơi lưu trú", "a room or building in which someone may live or stay",
                        "University accommodation must be booked two months in advance.", "Chỗ ở ký túc xá đại học phải được đặt trước hai tháng.",
                        "student accommodation | affordable accommodation", "housing -> lodging -> accommodation (2 chữ c, 2 chữ m!)", "A2", "Band 4.5"),
                card("itinerary", "n.", "/aɪˈtɪn.ə.rer.i/", "lịch trình chuyến đi", "a detailed route or plan for a journey",
                        "The tour guide emailed us the updated travel itinerary.", "Hướng dẫn viên đã gửi email cho chúng tôi lịch trình chuyến đi cập nhật.",
                        "travel itinerary | detailed itinerary", "trip plan -> schedule -> itinerary", "A2", "Band 4.5"),
                card("reservation", "n.", "/ˌrez.ɚˈveɪ.ʃən/", "sự đặt chỗ trước", "an arrangement to have a seat, room, or table kept for you",
                        "I would like to confirm my dinner reservation for tonight.", "Tôi muốn xác nhận đặt bàn ăn tối cho tối nay.",
                        "make a reservation | cancel a reservation", "booking -> reservation", "A2", "Band 4.5"),
                card("exhibition", "n.", "/ˌek.səˈbɪʃ.ən/", "triển lãm", "a public display of works of art or items of interest",
                        "Entrance to the photography exhibition is free for students.", "Vé vào triển lãm nhiếp ảnh hoàn toàn miễn phí cho sinh viên.",
                        "art exhibition | annual exhibition", "show -> display -> exhibition (chú ý âm câm 'h'!)", "A2", "Band 4.5"),
                card("deposit", "n.", "/dɪˈpɑː.zɪt/", "tiền đặt cọc", "a sum payable as a first installment or security",
                        "Tenants are required to pay a refundable security deposit.", "Người thuê nhà cần đóng một khoản tiền đặt cọc có hoàn lại.",
                        "pay a deposit | refundable deposit", "down payment -> deposit", "A2", "Band 4.5"),
                card("facilities", "n.", "/fəˈsɪl.ə.tiz/", "cơ sở vật chất, tiện nghi", "places, equipment, or services provided for a purpose",
                        "The sports center offers modern swimming and gym facilities.", "Trung tâm thể thao cung cấp cơ sở vật chất bơi lội và phòng tập hiện đại.",
                        "sports facilities | medical facilities", "equipment -> amenities -> facilities", "A2", "Band 4.5"),
                card("colleague", "n.", "/ˈkɑː.liːɡ/", "đồng nghiệp", "a person with whom one works in a profession",
                        "A helpful colleague showed me how to use the new software.", "Một người đồng nghiệp nhiệt tình đã chỉ tôi cách dùng phần mềm mới.",
                        "close colleague | former colleague", "coworker -> colleague", "A2", "Band 4.5"),
                card("maintenance", "n.", "/ˈmeɪn.tən.əns/", "sự bảo trì, bảo dưỡng", "the process of keeping something in good condition",
                        "The swimming pool is closed on Mondays for routine maintenance.", "Hồ bơi đóng cửa vào thứ Hai để bảo trì định kỳ.",
                        "routine maintenance | maintenance fee", "upkeep -> repair -> maintenance", "A2", "Band 4.5")
        )));

        decks.add(new DeckSeed("lx-s2-travel", "stage-2-pre-ielts", "3.5-4.5", "A2", "Lifestyle & Culture",
                "Du lịch, Văn hóa & Trải nghiệm", "Travel, Culture & Local Experiences",
                "Từ vựng chủ đề Du lịch & Văn hóa thường gặp trong IELTS Speaking Part 1–2.",
                "Practical Travel and Cultural vocabulary for IELTS Speaking Parts 1 and 2.",
                "emerald", List.of(
                card("destination", "n.", "/ˌdes.təˈneɪ.ʃən/", "điểm đến", "the place to which someone is going",
                        "Hoi An remains a popular destination for cultural travelers.", "Hội An vẫn là điểm đến được yêu thích của du khách yêu văn hóa.",
                        "tourist destination | top destination", "place -> spot -> destination", "A2", "Band 4.5"),
                card("hospitality", "n.", "/ˌhɑː.spɪˈtæl.ə.t̬i/", "lòng hiếu khách", "friendly and generous reception of guests or strangers",
                        "Visitors are deeply impressed by the warmth and hospitality of locals.", "Du khách ấn tượng sâu sắc trước sự ấm áp và hiếu khách của người dân.",
                        "warm hospitality | local hospitality", "friendliness -> warmth -> hospitality", "A2", "Band 4.5"),
                card("cuisine", "n.", "/kwɪˈziːn/", "ẩm thực", "a style or method of cooking characteristic of a region",
                        "Vietnamese street cuisine balances fresh herbs and rich broth.", "Ẩm thực đường phố Việt Nam cân bằng giữa rau thơm tươi và nước dùng đậm đà.",
                        "local cuisine | traditional cuisine", "food -> cooking -> cuisine", "A2", "Band 4.5"),
                card("heritage", "n.", "/ˈher.ɪ.t̬ɪdʒ/", "di sản", "valued traditions, buildings, and qualities passed down",
                        "Preserving cultural heritage helps younger generations understand their roots.", "Bảo tồn di sản văn hóa giúp thế hệ trẻ hiểu về cội nguồn của mình.",
                        "cultural heritage | world heritage site", "tradition -> legacy -> heritage", "A2", "Band 4.5"),
                card("departure", "n.", "/dɪˈpɑːr.tʃɚ/", "sự khởi hành", "the action of leaving, especially to start a journey",
                        "Passengers should arrive two hours before international departure.", "Hành khách nên có mặt hai tiếng trước giờ khởi hành quốc tế.",
                        "departure lounge | departure time", "leaving -> takeoff -> departure", "A2", "Band 4.5"),
                card("souvenir", "n.", "/ˌsuː.vəˈnɪr/", "quà lưu niệm", "a thing kept as a reminder of a person, place, or event",
                        "I bought a handmade ceramic cup as a souvenir from Bat Trang.", "Tôi đã mua một chiếc cốc gốm thủ công làm quà lưu niệm từ Bát Tràng.",
                        "buy a souvenir | handmade souvenir", "gift -> keepsake -> souvenir", "A2", "Band 4.5"),
                card("breathtaking", "adj.", "/ˈbreθˌteɪ.kɪŋ/", "đẹp ngoạn mục, choáng ngợp", "astonishing or awe-inspiring in quality",
                        "The sunrise over Ha Long Bay offered a breathtaking view.", "Bình minh trên Vịnh Hạ Long mang đến khung cảnh đẹp ngoạn mục.",
                        "breathtaking scenery | breathtaking view", "beautiful -> stunning -> breathtaking", "A2", "Band 4.5"),
                card("affordable", "adj.", "/əˈfɔːr.də.bəl/", "giá cả phải chăng", "inexpensive; reasonably priced",
                        "Public buses provide an affordable way to explore the city.", "Xe buýt công cộng mang lại cách khám phá thành phố với chi phí phải chăng.",
                        "affordable price | affordable housing", "cheap -> reasonable -> affordable", "A2", "Band 4.5")
        )));

        // === STAGE 3: 4.5-5.5 (B1) ===
        decks.add(new DeckSeed("lx-s3-edu-work", "stage-3-stepping-stone", "4.5-5.5", "B1", "Education & Work",
                "Giáo dục, Sự nghiệp & Kỹ năng", "Education, Career & Productivity",
                "Chủ đề xuất hiện với tần suất cao nhất trong IELTS Writing Task 2 & Speaking Part 3.",
                "Highest-frequency vocabulary for Education and Work topics in IELTS.",
                "amber", List.of(
                card("curriculum", "n.", "/kəˈrɪk.jə.ləm/", "chương trình giảng dạy", "the subjects comprising a course of study in a school",
                        "Financial literacy should be integrated into the high school curriculum.", "Kiến thức tài chính nên được tích hợp vào chương trình giảng dạy trung học.",
                        "school curriculum | national curriculum", "course list -> syllabus -> curriculum", "B1", "Band 5.5"),
                card("deadline", "n.", "/ˈded.laɪn/", "hạn chót", "the latest time or date by which something should be completed",
                        "Breaking large essays into smaller tasks helps me meet every deadline.", "Chia bài luận lớn thành các việc nhỏ giúp tôi hoàn thành đúng mọi hạn chót.",
                        "meet a deadline | tight deadline | miss a deadline", "time limit -> due date -> deadline", "B1", "Band 5.5"),
                card("collaborate", "v.", "/kəˈlæb.ə.reɪt/", "hợp tác, cộng tác", "to work jointly on an activity or project",
                        "Researchers from three universities collaborated on the climate study.", "Các nhà nghiên cứu từ ba trường đại học đã hợp tác trong nghiên cứu khí hậu.",
                        "collaborate closely | collaborate on a project", "work together -> cooperate -> collaborate", "B1", "Band 5.5"),
                card("qualification", "n.", "/ˌkwɑː.lə.fəˈkeɪ.ʃən/", "bằng cấp, trình độ chuyên môn", "an official accomplishment or degree making someone suitable for a job",
                        "Practical experience is often just as valuable as academic qualifications.", "Kinh nghiệm thực tế thường quý giá không kém gì bằng cấp học thuật.",
                        "academic qualifications | professional qualification", "degree -> certificate -> qualification", "B1", "Band 5.5"),
                card("productive", "adj.", "/prəˈdʌk.tɪv/", "năng suất, hiệu quả", "achieving a significant amount of useful results",
                        "Early morning hours are my most productive time for deep reading.", "Những giờ sáng sớm là khoảng thời gian năng suất nhất của tôi để đọc sâu.",
                        "highly productive | productive meeting", "effective -> fruitful -> productive", "B1", "Band 5.5"),
                card("feedback", "n.", "/ˈfiːd.bæk/", "phản hồi, nhận xét góp ý", "helpful information or criticism given to improve performance",
                        "Constructive feedback on essays accelerates writing improvement.", "Nhận xét mang tính xây dựng trên bài luận giúp tăng tốc độ tiến bộ kỹ năng viết.",
                        "constructive feedback | detailed feedback", "comment -> review -> constructive feedback", "B1", "Band 5.5"),
                card("discipline", "n.", "/ˈdɪs.ə.plɪn/", "tính kỷ luật", "the practice of training oneself to follow rules or habits consistently",
                        "Self-study requires strong discipline rather than fleeting motivation.", "Tự học đòi hỏi tính kỷ luật vững vàng hơn là cảm hứng nhất thời.",
                        "self-discipline | strict discipline", "self-control -> willpower -> discipline", "B1", "Band 5.5"),
                card("opportunity", "n.", "/ˌɑː.pɚˈtuː.nə.t̬i/", "cơ hội", "a set of circumstances that makes it possible to do something",
                        "Scholarships create equal opportunities for talented rural students.", "Học bổng tạo ra cơ hội bình đẳng cho học sinh tài năng ở nông thôn.",
                        "equal opportunity | golden opportunity", "chance -> prospect -> opportunity", "B1", "Band 5.5")
        )));

        decks.add(new DeckSeed("lx-s3-writing-task1", "stage-3-stepping-stone", "4.5-5.5", "B1", "IELTS Writing Task 1",
                "Ngôn ngữ Biểu đồ & Xu hướng Writing Task 1", "Chart Trends & Data Lexicon (Task 1)",
                "Bộ động từ và danh từ cốt lõi giúp mô tả số liệu tăng/giảm/dao động chuẩn xác trong Writing Task 1.",
                "Essential verbs and nouns to describe rises, drops, and fluctuations in IELTS Task 1.",
                "sky", List.of(
                card("fluctuate", "v.", "/ˈflʌk.tʃu.eɪt/", "dao động thất thường", "to rise and fall irregularly in number or amount",
                        "Oil prices fluctuated wildly between 2020 and 2024.", "Giá dầu dao động mạnh trong giai đoạn từ năm 2020 đến 2024.",
                        "fluctuate slightly | fluctuate wildly", "go up and down -> vary -> fluctuate", "B1", "Band 5.5+"),
                card("plummet", "v.", "/ˈplʌm.ɪt/", "giảm mạnh, lao dốc", "to fall or drop straight down at high speed",
                        "DVD sales plummeted dramatically after streaming services emerged.", "Doanh số đĩa DVD lao dốc mạnh sau khi các dịch vụ phát trực tuyến ra đời.",
                        "plummet dramatically | prices plummeted", "fall fast -> drop sharply -> plummet", "B1", "Band 6.0+"),
                card("surge", "n./v.", "/sɝːdʒ/", "tăng vọt", "a sudden powerful upward movement or increase",
                        "There was a dramatic surge in renewable energy investment.", "Đã có một sự tăng vọt ấn tượng trong đầu tư năng lượng tái tạo.",
                        "sudden surge | surge in demand", "big jump -> sharp rise -> surge", "B1", "Band 6.0+"),
                card("proportion", "n.", "/prəˈpɔːr.ʃən/", "tỷ lệ, phần trăm", "a part, share, or number considered in comparative relation to a whole",
                        "The proportion of elderly citizens is projected to double by 2050.", "Tỷ lệ công dân cao tuổi được dự báo sẽ tăng gấp đôi vào năm 2050.",
                        "large proportion | significant proportion of", "percent -> share -> proportion", "B1", "Band 6.0"),
                card("plateau", "v./n.", "/plæˈtoʊ/", "chững lại, đi ngang sau khi tăng", "to reach a state of little or no change after a time of growth",
                        "Enrollment figures rose steadily before reaching a plateau in May.", "Số liệu tuyển sinh tăng đều trước khi chững lại vào tháng Năm.",
                        "reach a plateau | plateau at 40%", "level off -> stabilize -> reach a plateau", "B1", "Band 6.5"),
                card("outnumber", "v.", "/ˌaʊtˈnʌm.bɚ/", "nhiều hơn, áp đảo về số lượng", "to be more numerous than another group",
                        "Online shoppers now outnumber in-store buyers in many urban areas.", "Người mua sắm trực tuyến nay đã áp đảo người mua tại cửa hàng ở nhiều đô thị.",
                        "far outnumber | outnumber by two to one", "be more than -> exceed -> outnumber", "B1", "Band 6.5"),
                card("gradually", "adv.", "/ˈɡrædʒ.u.ə.li/", "dần dần, từ từ", "in a slow, steady manner over a period of time",
                        "Literacy rates across the region increased gradually over three decades.", "Tỷ lệ biết chữ toàn khu vực đã tăng dần đều qua ba thập kỷ.",
                        "increase gradually | gradually decline", "slowly -> steadily -> gradually", "B1", "Band 5.5"),
                card("respectively", "adv.", "/rɪˈspek.tɪv.li/", "lần lượt tương ứng", "separately and in the order already mentioned",
                        "Exports for Vietnam and Thailand stood at 35% and 28%, respectively.", "Xuất khẩu của Việt Nam và Thái Lan đứng ở mức lần lượt là 35% và 28%.",
                        "A and B, respectively", "in that order -> respectively", "B1", "Band 6.0")
        )));

        // === STAGE 4: 6.0-6.5 (B2) ===
        decks.add(new DeckSeed("lx-s4-env-urban", "stage-4-academic-core", "6.0-6.5", "B2", "IELTS Core",
                "Môi trường, Khí hậu & Đô thị bền vững", "Environment, Climate & Sustainable Cities",
                "Hệ thống Collocations trọng tâm giúp xử lý trọn vẹn đề thi Môi trường & Đô thị hóa Band 6.5+.",
                "High-impact collocations for Environment and Urbanization essays at Band 6.5+.",
                "teal", List.of(
                card("sustainable", "adj.", "/səˈsteɪ.nə.bəl/", "bền vững", "able to be maintained without depleting natural resources",
                        "Investing in public transit is key to sustainable urban development.", "Đầu tư giao thông công cộng là chìa khóa cho phát triển đô thị bền vững.",
                        "sustainable development | sustainable energy", "green -> eco-friendly -> sustainable", "B2", "Band 6.5"),
                card("emissions", "n.", "/iˈmɪʃ.ənz/", "khí thải", "the production and discharge of gas or radiation",
                        "Strict regulations are needed to curb carbon emissions from factories.", "Cần các quy định nghiêm ngặt để kiềm chế lượng khí thải carbon từ nhà máy.",
                        "carbon emissions | curb emissions | greenhouse gas emissions", "pollution gas -> exhaust -> carbon emissions", "B2", "Band 6.5"),
                card("biodiversity", "n.", "/ˌbaɪ.oʊ.dɪˈvɝː.sə.t̬i/", "đa dạng sinh học", "the variety of plant and animal life in an ecosystem",
                        "Deforestation poses an immediate threat to tropical biodiversity.", "Nạn phá rừng gây ra mối đe dọa trực tiếp tới đa dạng sinh học nhiệt đới.",
                        "preserve biodiversity | loss of biodiversity", "wildlife variety -> ecosystem richness -> biodiversity", "B2", "Band 6.5"),
                card("congestion", "n.", "/kənˈdʒes.tʃən/", "sự ùn tắc, tắc nghẽn", "overcrowding of roads causing slow traffic",
                        "Expanding metro lines can significantly ease traffic congestion.", "Mở rộng các tuyến tàu điện ngầm có thể giảm đáng kể ùn tắc giao thông.",
                        "traffic congestion | ease congestion", "traffic jam -> gridlock -> traffic congestion", "B2", "Band 6.5"),
                card("renewable", "adj.", "/rɪˈnuː.ə.bəl/", "có thể tái tạo", "not depleted when used, such as solar or wind energy",
                        "Countries are transitioning from fossil fuels to renewable energy sources.", "Các quốc gia đang chuyển dịch từ nhiên liệu hóa thạch sang nguồn năng lượng tái tạo.",
                        "renewable energy | renewable resources", "clean power -> renewable energy", "B2", "Band 6.5"),
                card("infrastructure", "n.", "/ˈɪn.frəˌstrʌk.tʃɚ/", "cơ sở hạ tầng", "the basic physical systems of a country or city",
                        "Rapid urbanization often overwhelms aging city infrastructure.", "Đô thị hóa nhanh chóng thường làm quá tải cơ sở hạ tầng thành phố đã cũ.",
                        "transport infrastructure | upgrade infrastructure", "public systems -> roads and bridges -> infrastructure", "B2", "Band 6.5"),
                card("contaminate", "v.", "/kənˈtæm.ə.neɪt/", "làm ô nhiễm, làm nhiễm bẩn", "to make something impure by exposure to poisonous substances",
                        "Industrial waste can contaminate groundwater for decades.", "Chất thải công nghiệp có thể làm nhiễm bẩn nguồn nước ngầm suốt nhiều thập kỷ.",
                        "contaminate water supplies | heavily contaminated", "dirty -> pollute -> contaminate", "B2", "Band 6.5"),
                card("deplete", "v.", "/dɪˈpliːt/", "làm cạn kiệt", "to diminish severely the quantity or supply of resources",
                        "Overfishing continues to deplete marine populations worldwide.", "Đánh bắt quá mức tiếp tục làm cạn kiệt quần thể sinh vật biển toàn cầu.",
                        "deplete natural resources | ozone depletion", "use up -> exhaust -> deplete", "B2", "Band 6.5+")
        )));

        decks.add(new DeckSeed("lx-s4-society-health", "stage-4-academic-core", "6.0-6.5", "B2", "Public Health & Society",
                "Y tế Cộng đồng & Đời sống Xã hội", "Public Health & Modern Society",
                "Collocations học thuật cho chủ đề Sức khỏe, Lối sống ít vận động và Phúc lợi xã hội.",
                "Academic collocations for Healthcare, Sedentary Lifestyles, and Social Welfare.",
                "emerald", List.of(
                card("sedentary", "adj.", "/ˈsed.ən.ter.i/", "ít vận động, ngồi nhiều", "characterized by much sitting and little physical exercise",
                        "A sedentary lifestyle increases the risk of cardiovascular disease.", "Lối sống ít vận động làm tăng nguy cơ mắc các bệnh tim mạch.",
                        "sedentary lifestyle | sedentary office job", "inactive -> sitting a lot -> sedentary", "B2", "Band 6.5+"),
                card("preventive", "adj.", "/prɪˈven.t̬ɪv/", "mang tính phòng ngừa", "designed to keep something undesirable such as illness from occurring",
                        "Governments should allocate more funds to preventive healthcare.", "Chính phủ nên phân bổ thêm ngân sách cho y tế dự phòng.",
                        "preventive medicine | preventive measures", "protective -> precautionary -> preventive", "B2", "Band 6.5"),
                card("well-being", "n.", "/ˈwelˌbiː.ɪŋ/", "sức khỏe toàn diện & hạnh phúc", "the state of being comfortable, healthy, or happy",
                        "Excessive screen time negatively affects adolescents' mental well-being.", "Thời gian dùng màn hình quá mức ảnh hưởng tiêu cực đến sức khỏe tinh thần thanh thiếu niên.",
                        "mental well-being | physical well-being", "happiness -> health -> well-being", "B2", "Band 6.5"),
                card("disparity", "n.", "/dɪˈspær.ə.t̬i/", "sự chênh lệch, bất bình đẳng", "a noticeable and often unfair difference",
                        "Remote learning highlighted the digital disparity between urban and rural schools.", "Học trực tuyến làm lộ rõ sự chênh lệch số giữa trường thành thị và nông thôn.",
                        "income disparity | widen the disparity", "gap -> difference -> disparity", "B2", "Band 6.5+"),
                card("vulnerable", "adj.", "/ˈvʌl.nɚ.ə.bəl/", "dễ bị tổn thương", "exposed to the possibility of being harmed physically or emotionally",
                        "Elderly citizens are particularly vulnerable during extreme heatwaves.", "Người cao tuổi đặc biệt dễ bị tổn thương trong những đợt nắng nóng cực đoan.",
                        "vulnerable groups | economically vulnerable", "weak -> at risk -> vulnerable", "B2", "Band 6.5"),
                card("subsidize", "v.", "/ˈsʌb.sə.daɪz/", "trợ cấp, hỗ trợ tài chính", "to support financially, typically by government funding",
                        "Many governments subsidize public transport to reduce car dependency.", "Nhiều chính phủ trợ giá giao thông công cộng nhằm giảm sự phụ thuộc vào ô tô.",
                        "heavily subsidized | subsidize healthcare", "fund -> support financially -> subsidize", "B2", "Band 6.5+"),
                card("longevity", "n.", "/lɑːnˈdʒev.ə.t̬i/", "tuổi thọ cao", "long life or long existence",
                        "Balanced nutrition and medical advances have increased human longevity.", "Dinh dưỡng cân bằng và tiến bộ y học đã làm tăng tuổi thọ con người.",
                        "increase longevity | human longevity", "long life -> lifespan -> longevity", "B2", "Band 6.5+"),
                card("rehabilitation", "n.", "/ˌriː.həˌbɪl.əˈteɪ.ʃən/", "sự phục hồi / cải tạo hòa nhập", "restoring someone to health or normal life through training",
                        "Vocational training plays a vital role in offender rehabilitation.", "Đào tạo nghề đóng vai trò sống còn trong việc tái hòa nhập cho người lầm lỗi.",
                        "rehabilitation program | physical rehabilitation", "recovery -> reform -> rehabilitation", "B2", "Band 6.5+")
        )));

        // === STAGE 5: 7.0-7.5 (C1) ===
        decks.add(new DeckSeed("lx-s5-paraphrase", "stage-5-academic-advanced", "7.0-7.5", "C1", "Paraphrasing Mastery",
                "Chuỗi Paraphrasing Học Thuật Vàng (Band 7.5)", "Academic Golden Paraphrasing Chains",
                "Bộ động từ & tính từ học thuật thay thế từ cơ bản chuẩn ngữ cảnh — vũ khí cốt lõi nâng điểm Writing & Reading.",
                "Precision academic verbs and adjectives replacing basic words without unnatural inflation.",
                "violet", List.of(
                card("mitigate", "v.", "/ˈmɪt̬.ə.ɡeɪt/", "giảm nhẹ, làm dịu bớt (tác hại/rủi ro)", "to make something bad less severe, serious, or painful",
                        "Reforestation projects help mitigate the devastating effects of soil erosion.", "Các dự án trồng lại rừng giúp giảm thiểu tác động tàn phá của xói mòn đất.",
                        "mitigate climate impacts | mitigate risks", "reduce -> alleviate -> mitigate (chỉ đi với vấn đề tiêu cực!)", "C1", "Band 7.5+"),
                card("exacerbate", "v.", "/ɪɡˈzæs.ɚ.beɪt/", "làm trầm trọng thêm", "to make a problem, bad situation, or negative feeling worse",
                        "Unchecked housing speculation has exacerbated urban inequality.", "Đầu cơ nhà đất không kiểm soát đã làm trầm trọng thêm bất bình đẳng đô thị.",
                        "exacerbate the crisis | exacerbate tensions", "make worse -> aggravate -> exacerbate", "C1", "Band 7.5+"),
                card("proliferate", "v.", "/prəˈlɪf.ə.reɪt/", "sinh sôi, gia tăng nhanh chóng", "to increase rapidly in numbers; multiply",
                        "Short-form video platforms have proliferated across the globe.", "Các nền tảng video ngắn đã phát triển bùng nổ trên toàn cầu.",
                        "proliferate rapidly | proliferation of smartphones", "grow fast -> multiply -> proliferate", "C1", "Band 7.5+"),
                card("indispensable", "adj.", "/ˌɪn.dɪˈspen.sə.bəl/", "không thể thiếu được", "absolutely necessary; impossible to do without",
                        "Critical thinking has become indispensable in an era of misinformation.", "Tư duy phản biện đã trở nên không thể thiếu trong kỷ nguyên tin giả.",
                        "indispensable tool | play an indispensable role", "important -> crucial -> indispensable", "C1", "Band 7.5"),
                card("detrimental", "adj.", "/ˌdet.rəˈmen.təl/", "có hại, gây tổn hại", "tending to cause harm",
                        "Chronic sleep deprivation is detrimental to cognitive performance.", "Thiếu ngủ kéo dài gây tổn hại lớn tới hiệu suất nhận thức.",
                        "detrimental effect on | prove detrimental to", "harmful -> damaging -> detrimental", "C1", "Band 7.5"),
                card("contend", "v.", "/kənˈtend/", "lập luận, cho rằng (trong tranh luận)", "to assert something as a position in an argument",
                        "Critics contend that standardized tests narrow students' creativity.", "Giới phê bình lập luận rằng các kỳ thi chuẩn hóa làm thu hẹp sự sáng tạo của học sinh.",
                        "critics contend that | scholars contend", "say -> argue -> contend", "C1", "Band 7.5+"),
                card("precipitate", "v.", "/prɪˈsɪp.ə.teɪt/", "châm ngòi, thúc đẩy (biến cố xảy ra đột ngột)", "to cause a serious event to happen suddenly or sooner than expected",
                        "Sudden interest rate hikes can precipitate an economic slowdown.", "Việc tăng lãi suất đột ngột có thể châm ngòi cho sự suy giảm kinh tế.",
                        "precipitate a crisis | precipitate change", "cause -> trigger -> precipitate", "C1", "Band 7.5+"),
                card("corroborate", "v.", "/kəˈrɑː.bə.reɪt/", "củng cố, chứng thực bằng bằng chứng", "to confirm or give support to a statement, theory, or finding",
                        "Recent empirical studies corroborate the link between green spaces and lower stress.", "Các nghiên cứu thực nghiệm gần đây củng cố mối liên hệ giữa không gian xanh và giảm căng thẳng.",
                        "corroborate a theory | empirical data corroborates", "support -> confirm -> corroborate", "C1", "Band 7.5+")
        )));

        decks.add(new DeckSeed("lx-s5-tech-ai", "stage-5-academic-advanced", "7.0-7.5", "C1", "Digital & AI",
                "Công nghệ Số, AI & Đạo đức Dữ liệu", "Digital Technology, AI & Data Ethics",
                "Từ vựng học thuật phân tích Tự động hóa, Trí tuệ nhân tạo và Quyền riêng tư.",
                "Sharp academic vocabulary for Automation, Artificial Intelligence, and Data Privacy.",
                "sky", List.of(
                card("ubiquitous", "adj.", "/juːˈbɪk.wə.təs/", "phổ biến khắp mọi nơi", "present, appearing, or found everywhere",
                        "Algorithmic recommendations have become ubiquitous in daily digital life.", "Các gợi ý bằng thuật toán đã trở nên hiện diện khắp mọi nơi trong đời sống số.",
                        "ubiquitous smartphones | become ubiquitous", "everywhere -> widespread -> ubiquitous", "C1", "Band 7.5+"),
                card("obsolete", "adj.", "/ˌɑːb.səˈliːt/", "lỗi thời, không còn được dùng", "out of date and replaced by something newer",
                        "Automation may render certain repetitive clerical tasks obsolete.", "Tự động hóa có thể khiến một số công việc văn phòng lặp đi lặp lại trở nên lỗi thời.",
                        "render obsolete | become obsolete", "old-fashioned -> outdated -> obsolete", "C1", "Band 7.5"),
                card("unprecedented", "adj.", "/ʌnˈpres.ə.den.tɪd/", "chưa từng có tiền lệ", "never done or known before",
                        "Generative AI is evolving at an unprecedented pace.", "Trí tuệ nhân tạo tạo sinh đang phát triển với tốc độ chưa từng có tiền lệ.",
                        "unprecedented scale | unprecedented pace", "never seen before -> record-breaking -> unprecedented", "C1", "Band 7.5"),
                card("surveillance", "n.", "/sɚˈveɪ.ləns/", "sự giám sát, theo dõi", "close observation, especially of a suspected spy, criminal, or public space",
                        "Widespread facial recognition raises ethical concerns over mass surveillance.", "Nhận diện khuôn mặt tràn lan làm dấy lên lo ngại đạo đức về giám sát hàng loạt.",
                        "mass surveillance | constant surveillance", "monitoring -> tracking -> surveillance", "C1", "Band 7.5"),
                card("autonomy", "n.", "/ɑːˈtɑː.nə.mi/", "quyền tự chủ, tính độc lập", "the right or condition of self-government and independent decision-making",
                        "Flexible remote work grants employees greater autonomy over their schedules.", "Làm việc từ xa linh hoạt trao cho nhân viên quyền tự chủ lớn hơn đối với lịch trình.",
                        "personal autonomy | greater autonomy", "independence -> freedom -> autonomy", "C1", "Band 7.5"),
                card("repercussion", "n.", "/ˌriː.pɚˈkʌʃ.ən/", "hệ lụy, hậu quả sâu rộng", "an unintended consequence occurring some time after an action",
                        "Data breaches carry severe financial and reputational repercussions.", "Rò rỉ dữ liệu kéo theo những hệ lụy nghiêm trọng về tài chính và uy tín.",
                        "far-reaching repercussions | serious repercussions", "result -> negative effect -> repercussion", "C1", "Band 7.5+"),
                card("harness", "v.", "/ˈhɑːr.nəs/", "khai thác, tận dụng (sức mạnh/công nghệ)", "to control and make effective use of resources or technology",
                        "Educators can harness adaptive software to personalize student learning.", "Nhà giáo dục có thể khai thác phần mềm thích ứng để cá nhân hóa việc học.",
                        "harness technology | harness solar power", "use -> utilize -> harness", "C1", "Band 7.5"),
                card("scrutinize", "v.", "/ˈskruː.tən.aɪz/", "xem xét kỹ lưỡng, soi xét cẩn trọng", "to examine or inspect closely and thoroughly",
                        "Readers must scrutinize online sources before sharing sensational news.", "Độc giả phải kiểm chứng kỹ lưỡng các nguồn tin trực tuyến trước khi chia sẻ tin giật gân.",
                        "closely scrutinize | public scrutiny", "check carefully -> examine -> scrutinize", "C1", "Band 7.5+")
        )));

        // === STAGE 6: 8.0-8.5 (C1+) ===
        decks.add(new DeckSeed("lx-s6-econ-policy", "stage-6-high-band", "8.0-8.5", "C1", "Economics & Policy",
                "Kinh tế Toàn cầu & Chính sách Công", "Global Economics & Public Policy",
                "Từ vựng Band 8.0–8.5 cho bài luận Thuế, Toàn cầu hóa, Phúc lợi và Quản trị nhà nước.",
                "Band 8.0–8.5 vocabulary for Taxation, Globalization, Welfare, and Governance essays.",
                "amber", List.of(
                card("egalitarian", "adj.", "/ɪˌɡæl.əˈter.i.ən/", "bình đẳng, hướng tới sự công bằng xã hội", "believing in or based on the principle that all people deserve equal rights and opportunities",
                        "Progressive taxation is often defended as a pillar of an egalitarian society.", "Thuế lũy tiến thường được bảo vệ như một trụ cột của xã hội bình đẳng.",
                        "egalitarian society | egalitarian principles", "fair -> equal -> egalitarian", "C1", "Band 8.0+"),
                card("fiscal", "adj.", "/ˈfɪs.kəl/", "thuộc về tài khóa, ngân sách nhà nước", "relating to government revenue, especially taxes and public spending",
                        "Prudent fiscal policies help cushion economies during global recessions.", "Chính sách tài khóa thận trọng giúp bảo vệ nền kinh tế trong các đợt suy thoái toàn cầu.",
                        "fiscal policy | fiscal discipline", "budgetary -> tax-related -> fiscal", "C1", "Band 8.0+"),
                card("incentivize", "v.", "/ɪnˈsen.t̬ə.vaɪz/", "tạo động lực khuyến khích (bằng lợi ích)", "to motivate or encourage someone to act through rewards or benefits",
                        "Tax rebates can incentivize manufacturers to adopt clean technologies.", "Ưu đãi hoàn thuế có thể khuyến khích các nhà sản xuất áp dụng công nghệ sạch.",
                        "financially incentivize | incentivize innovation", "encourage -> reward -> incentivize", "C1", "Band 8.0"),
                card("panacea", "n.", "/ˌpæn.əˈsiː.ə/", "giải pháp vạn năng (thường dùng ở dạng phủ định: not a panacea)", "a solution or remedy for all difficulties or diseases",
                        "Technological innovation alone is no panacea for deep-rooted social problems.", "Chỉ riêng đổi mới công nghệ không phải là liều thuốc vạn năng cho các vấn đề xã hội sâu rễ.",
                        "no panacea for | universal panacea", "cure-all -> magic bullet -> panacea", "C1", "Band 8.5"),
                card("ramification", "n.", "/ˌræm.ə.fəˈkeɪ.ʃən/", "hệ quả phức tạp kéo theo", "a complex or unwelcome consequence of an action or event",
                        "Lawmakers must weigh the long-term ethical ramifications of gene editing.", "Các nhà lập pháp phải cân nhắc những hệ quả đạo đức lâu dài của chỉnh sửa gen.",
                        "legal ramifications | far-reaching ramifications", "consequence -> fallout -> ramification", "C1", "Band 8.5"),
                card("stagnation", "n.", "/stæɡˈneɪ.ʃən/", "sự trì trệ, đình trệ", "lack of activity, growth, or development",
                        "Prolonged wage stagnation erodes consumer purchasing power.", "Tình trạng tiền lương trì trệ kéo dài làm bào mòn sức mua của người tiêu dùng.",
                        "economic stagnation | wage stagnation", "lack of growth -> standstill -> stagnation", "C1", "Band 8.0+"),
                card("viable", "adj.", "/ˈvaɪ.ə.bəl/", "khả thi, có thể thực hiện bền vững", "capable of working successfully; feasible",
                        "High-speed rail offers an economically viable alternative to short-haul flights.", "Đường sắt cao tốc mang lại giải pháp thay thế khả thi về kinh tế cho các chuyến bay chặng ngắn.",
                        "economically viable | viable alternative", "possible -> workable -> viable", "C1", "Band 8.0"),
                card("Catalyst", "n.", "/ˈkæt̬.əl.ɪst/", "chất xúc tác, nhân tố thúc đẩy thay đổi", "a person or thing that precipitates an event or significant change",
                        "Public investment in literacy acted as a catalyst for regional prosperity.", "Đầu tư công vào xóa mù chữ đã đóng vai trò chất xúc tác cho sự thịnh vượng khu vực.",
                        "act as a catalyst for | catalyst for reform", "driver -> spark -> catalyst", "C1", "Band 8.0+")
        )));

        decks.add(new DeckSeed("lx-s6-psych-media", "stage-6-high-band", "8.0-8.5", "C1", "Cognition & Media",
                "Tâm lý học Nhận thức & Truyền thông", "Cognitive Psychology & Media Discourse",
                "Từ vựng phân tích hành vi con người, định kiến nhận thức và truyền thông đại chúng.",
                "Advanced lexicon for human behavior, cognitive bias, and media polarization.",
                "violet", List.of(
                card("polarize", "v.", "/ˈpoʊ.lə.raɪz/", "gây phân cực, chia rẽ quan điểm", "to divide into two sharply contrasting groups or sets of opinions",
                        "Echo chambers on social media tend to polarize public debate.", "Hiệu ứng buồng vang trên mạng xã hội có xu hướng làm phân cực các cuộc tranh luận công chúng.",
                        "deeply polarized | polarize society", "divide -> split -> polarize", "C1", "Band 8.0+"),
                card("susceptible", "adj.", "/səˈsep.tə.bəl/", "dễ bị ảnh hưởng, dễ mắc phải", "likely or liable to be influenced or harmed by a particular thing",
                        "Young audiences are particularly susceptible to targeted advertising.", "Khán giả trẻ đặc biệt dễ bị tác động bởi quảng cáo nhắm mục tiêu.",
                        "highly susceptible to | susceptible to manipulation", "easily influenced -> prone -> susceptible", "C1", "Band 8.0"),
                card("intrinsic", "adj.", "/ɪnˈtrɪn.zɪk/", "nội tại, thuộc về bản chất bên trong", "belonging naturally; essential from within",
                        "Intrinsic curiosity drives deeper learning than external grades alone.", "Sự tò mò nội tại thúc đẩy việc học sâu hơn so với chỉ điểm số bên ngoài.",
                        "intrinsic motivation | intrinsic value", "inner -> inherent -> intrinsic", "C1", "Band 8.5"),
                card("complacency", "n.", "/kəmˈpleɪ.sən.si/", "sự tự mãn, chủ quan", "a feeling of uncritical satisfaction with oneself or one's achievements",
                        "Early success should never breed complacency in competitive industries.", "Thành công bước đầu không bao giờ được phép sinh ra sự tự mãn trong các ngành cạnh tranh.",
                        "breed complacency | guard against complacency", "overconfidence -> carelessness -> complacency", "C1", "Band 8.5"),
                card("altruism", "n.", "/ˈæl.tru.ɪ.zəm/", "lòng vị tha, hành vi vì người khác", "disinterested and selfless concern for the well-being of others",
                        "Community volunteering fosters empathy and civic altruism.", "Hoạt động tình nguyện cộng đồng nuôi dưỡng sự thấu cảm và tinh thần vị tha công dân.",
                        "pure altruism | civic altruism", "selflessness -> generosity -> altruism", "C1", "Band 8.5"),
                card("sensationalism", "n.", "/senˈseɪ.ʃən.əl.ɪ.zəm/", "xu hướng giật gân câu khách", "the use of exciting or shocking stories at the expense of accuracy",
                        "Click-driven journalism often prioritizes sensationalism over factual depth.", "Báo chí chạy theo lượt nhấp thường ưu tiên tính giật gân hơn chiều sâu sự thật.",
                        "media sensationalism | resort to sensationalism", "hype -> exaggeration -> sensationalism", "C1", "Band 8.5"),
                card("empathy", "n.", "/ˈem.pə.θi/", "sự thấu cảm", "the ability to understand and share the feelings of another",
                        "Reading literature from diverse cultures cultivates cross-cultural empathy.", "Đọc văn học từ nhiều nền văn hóa nuôi dưỡng sự thấu cảm liên văn hóa.",
                        "cultivate empathy | deep empathy for", "understanding -> compassion -> empathy", "C1", "Band 8.0"),
                card("indoctrinate", "v.", "/ɪnˈdɑːk.trə.neɪt/", "nhồi sọ, áp đặt tư tưởng một chiều", "to teach a person or group to accept a set of beliefs uncritically",
                        "True education empowers students to question rather than indoctrinating them.", "Giáo dục chân chính trao quyền cho học sinh đặt câu hỏi thay vì áp đặt tư tưởng một chiều.",
                        "indoctrinate youth | uncritical indoctrination", "brainwash -> impose beliefs -> indoctrinate", "C1", "Band 8.5")
        )));

        // === STAGE 7: 9.0+ (C2) ===
        decks.add(new DeckSeed("lx-s7-rhetoric-9", "stage-7-mastery-9plus", "9.0+", "C2", "Academic 9.0+",
                "Tinh hoa Lập luận Writing Band 9.0", "Band 9.0 Rhetorical & Analytical Lexicon",
                "Ngôn ngữ lập luận học thuật chuẩn Band 9.0 theo phong cách chuẩn học thuật LexiArena.",
                "Precision C2 rhetorical lexicon inspired by LexiArena Band 9.0 Writing exemplars.",
                "rose", List.of(
                card("unequivocal", "adj.", "/ˌʌn.ɪˈkwɪv.ə.kəl/", "rõ ràng, dứt khoát, không thể chối cãi", "leaving no doubt; unambiguous",
                        "Scientific consensus on anthropogenic climate change is virtually unequivocal.", "Sự đồng thuận khoa học về biến đổi khí hậu do con người gần như không thể chối cãi.",
                        "unequivocal evidence | unequivocal support", "clear -> undeniable -> unequivocal", "C2", "Band 9.0"),
                card("dichotomy", "n.", "/daɪˈkɑː.t̬ə.mi/", "sự phân đôi đối lập (thường là lưỡng phân sai lầm)", "a division or contrast between two things represented as entirely opposed",
                        "Framing economic growth against environmental protection creates a false dichotomy.", "Đặt tăng trưởng kinh tế đối nghịch với bảo vệ môi trường tạo ra một thế lưỡng phân sai lầm.",
                        "false dichotomy | sharp dichotomy between", "split -> opposition -> false dichotomy", "C2", "Band 9.0"),
                card("antithetical", "adj.", "/ˌæn.t̬iˈθet̬.ɪ.kəl/", "đối nghịch hoàn toàn về bản chất", "directly opposed or contrasted; mutually incompatible",
                        "Censorship of academic inquiry is antithetical to scientific progress.", "Việc kiểm duyệt nghiên cứu học thuật đi ngược lại hoàn toàn với tiến bộ khoa học.",
                        "antithetical to democracy | fundamentally antithetical", "opposite -> contrary -> antithetical", "C2", "Band 9.0"),
                card("nuanced", "adj.", "/ˈnuː.ɑːnst/", "tinh tế, có chiều sâu đa góc nhìn", "characterized by subtle shades of meaning or expression",
                        "Complex bioethical dilemmas demand a nuanced regulatory approach.", "Những tình thế tiến thoái lưỡng nan về đạo đức sinh học đòi hỏi cách tiếp cận quản lý tinh tế, đa chiều.",
                        "nuanced understanding | nuanced perspective", "balanced -> subtle -> nuanced", "C2", "Band 9.0"),
                card("myopic", "adj.", "/maɪˈɑː.pɪk/", "thiển cận, thiếu tầm nhìn xa", "lacking foresight or intellectual insight",
                        "Prioritizing quarterly profits over ecosystem health is dangerously myopic.", "Ưu tiên lợi nhuận hàng quý hơn sức khỏe hệ sinh thái là sự thiển cận nguy hiểm.",
                        "myopic policy | dangerously myopic view", "short-sighted -> narrow -> myopic", "C2", "Band 9.0"),
                card("paradigm", "n.", "/ˈper.ə.daɪm/", "mô thức, hệ hình tư duy", "a typical example, pattern, or foundational model of thought",
                        "Remote collaboration has triggered a paradigm shift in corporate culture.", "Cộng tác từ xa đã tạo nên một cuộc dịch chuyển hệ hình trong văn hóa doanh nghiệp.",
                        "paradigm shift | dominant paradigm", "model -> framework -> paradigm shift", "C2", "Band 9.0"),
                card("conundrum", "n.", "/kəˈnʌn.drəm/", "bài toán nan giải, thế tiến thoái lưỡng nan", "a confusing and difficult problem or question",
                        "Aging demographics pose a fiscal conundrum for developed nations.", "Già hóa dân số đặt ra bài toán tài khóa nan giải cho các quốc gia phát triển.",
                        "ethical conundrum | policy conundrum", "hard problem -> dilemma -> conundrum", "C2", "Band 9.0"),
                card("commensurate", "adj.", "/kəˈmen.sɚ.ət/", "tương xứng, cân xứng với", "corresponding in size or degree; in proportion",
                        "Executive compensation should be commensurate with long-term value creation.", "Thù lao điều hành cần tương xứng với giá trị bền vững được tạo ra trong dài hạn.",
                        "commensurate with experience | commensurate reward", "matching -> proportional -> commensurate with", "C2", "Band 9.0+")
        )));

        decks.add(new DeckSeed("lx-s7-mastery-9plus", "stage-7-mastery-9plus", "9.0+", "C2", "Academic 9.0+",
                "Từ vựng Học thuật Đỉnh cao IELTS 9.0+ & SAT", "IELTS 9.0+ & SAT Scholarly Mastery",
                "Chặng cuối lộ trình LexiArena: Từ vựng C2 sắc bén cho bài đọc học thuật khó nhất và bài viết 9.0.",
                "Final LexiArena summit: C2 scholarly vocabulary for elite Reading passages and Band 9.0 prose.",
                "rose", List.of(
                card("ephemeral", "adj.", "/ɪˈfem.ɚ.əl/", "ngắn ngủi, phù du, chóng tàn", "lasting for a very short time",
                        "Viral internet fame is notoriously ephemeral compared to lasting craftsmanship.", "Sự nổi tiếng lan truyền trên mạng vốn vô cùng chóng tàn so với tay nghề bền vững.",
                        "ephemeral trends | ephemeral fame", "short-lived -> fleeting -> ephemeral", "C2", "Band 9.0+"),
                card("ostensibly", "adv.", "/ɑːˈsten.sə.bli/", "bề ngoài có vẻ như (nhưng thực chất có thể khác)", "apparently or purportedly, though perhaps not actually",
                        "Policies ostensibly designed to protect consumers sometimes restrict competition.", "Các chính sách bề ngoài được thiết kế để bảo vệ người tiêu dùng đôi khi lại hạn chế cạnh tranh.",
                        "ostensibly neutral | ostensibly aimed at", "seemingly -> on the surface -> ostensibly", "C2", "Band 9.0+"),
                card("ameliorate", "v.", "/əˈmiːl.jə.reɪt/", "cải thiện, làm tốt lên (hoàn cảnh khó khăn)", "to make something bad or unsatisfactory better",
                        "Targeted microfinance programs have helped ameliorate rural poverty.", "Các chương trình tài chính vi mô có mục tiêu đã giúp cải thiện tình trạng nghèo ở nông thôn.",
                        "ameliorate living conditions | ameliorate hardship", "improve -> relieve -> ameliorate", "C2", "Band 9.0+"),
                card("deleterious", "adj.", "/ˌdel.əˈtɪr.i.əs/", "độc hại, gây tổn hại ngầm nghiêm trọng", "causing harm or damage, often in a subtle or unexpected way",
                        "Microplastics exert deleterious effects on marine food chains.", "Vi nhựa gây ra những tác động tổn hại nghiêm trọng lên chuỗi thức ăn biển.",
                        "deleterious effects on | deleterious consequences", "harmful -> detrimental -> deleterious", "C2", "Band 9.0+"),
                card("juxtapose", "v.", "/ˌdʒʌk.stəˈpoʊz/", "đặt cạnh nhau để làm nổi bật sự tương phản", "to place close together for contrasting effect",
                        "The documentary juxtaposes opulent skyscrapers with adjacent informal settlements.", "Bộ phim tài liệu đặt những tòa nhà chọc trời xa hoa cạnh các khu dân cư tự phát để làm bật sự tương phản.",
                        "starkly juxtapose | juxtaposition of", "compare side by side -> contrast -> juxtapose", "C2", "Band 9.0+"),
                card("quintessential", "adj.", "/ˌkwɪn.təˈsen.ʃəl/", "điển hình nhất, tinh túy nhất", "representing the most perfect or typical example of a quality or class",
                        "Curiosity combined with rigor is the quintessential trait of great scientists.", "Sự tò mò kết hợp với tính nghiêm cẩn là phẩm chất tinh túy nhất của các nhà khoa học lớn.",
                        "quintessential example | quintessential quality", "classic -> ideal -> quintessential", "C2", "Band 9.0+"),
                card("pervasive", "adj.", "/pɚˈveɪ.sɪv/", "lan tỏa ngấm sâu khắp nơi (thường mang sắc thái đáng lo)", "spreading widely throughout an area or a group of people",
                        "A pervasive culture of overwork undermines long-term creative output.", "Văn hóa làm việc quá sức ăn sâu khắp nơi làm suy yếu năng suất sáng tạo dài hạn.",
                        "pervasive influence | pervasive anxiety", "widespread -> omnipresent -> pervasive", "C2", "Band 9.0+"),
                card("bolster", "v.", "/ˈboʊl.stɚ/", "củng cố, tiếp sức, nâng đỡ vững chắc", "to support, strengthen, or prop up",
                        "Transparent governance bolsters public trust in democratic institutions.", "Quản trị minh bạch củng cố vững chắc niềm tin của công chúng vào các định chế.",
                        "bolster confidence | bolster the argument", "strengthen -> reinforce -> bolster", "C2", "Band 9.0+")
        )));

        return decks;
    }

    private static CardSeed card(
            String word, String pos, String ipa, String meaningVi, String meaningEn,
            String exEn, String exVi, String collocations, String paraphrase, String level, String bandTag
    ) {
        return new CardSeed(word, pos, ipa, meaningVi, meaningEn, exEn, exVi, collocations, paraphrase, level, bandTag);
    }
}
