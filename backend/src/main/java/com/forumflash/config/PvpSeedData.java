package com.forumflash.config;

import com.forumflash.entity.PvpQuestionEntity;

import java.util.ArrayList;
import java.util.List;

public class PvpSeedData {

    public static List<PvpQuestionEntity> buildQuestions() {
        List<PvpQuestionEntity> q = new ArrayList<>();

        // =====================================================================
        // 1. LISTENING - FILL IN THE BLANK (IELTS Listening Dictation & Gap-fill)
        // =====================================================================
        q.add(listenFill("4.5-5.5",
                "🎧 Nghe câu thông báo IELTS Listening Part 1 và gõ chính xác từ còn thiếu:",
                "University ______ must be booked at least two months before the semester begins.",
                "University accommodation must be booked at least two months before the semester begins.",
                "accommodation",
                "n. (a____________ — chỗ ở, lưu trú; chú ý gấp đôi chữ c và m)",
                "Từ khóa 'accommodation' (chỗ ở) là bẫy chính tả kinh điển của IELTS Listening Part 1: có 2 chữ 'c' và 2 chữ 'm'."));

        q.add(listenFill("4.5-5.5",
                "🎧 Nghe hướng dẫn viên thông báo và điền danh từ chỉ 'lịch trình chuyến đi':",
                "Our tour coordinator has sent the updated travel ______ to everyone's email.",
                "Our tour coordinator has sent the updated travel itinerary to everyone's email.",
                "itinerary",
                "n. (i________ — lịch trình chuyến đi)",
                "'Itinerary' (/aɪˈtɪn.ə.rer.i/) thường xuất hiện trong Listening Section 1 chủ đề du lịch / hội thảo."));

        q.add(listenFill("4.5-5.5",
                "🎧 Nghe thông báo bảo trì trung tâm thể thao và điền từ còn thiếu:",
                "Please note that the indoor pool is closed every Monday morning for routine ______.",
                "Please note that the indoor pool is closed every Monday morning for routine maintenance.",
                "maintenance",
                "n. (m__________ — bảo trì, bảo dưỡng)",
                "'Maintenance' (bảo trì) rất dễ bị viết nhầm thành 'maintainance'. Chính tả đúng là m-a-i-n-t-e-n-a-n-c-e."));

        q.add(listenFill("6.0-6.5",
                "🎧 Nghe bài giảng IELTS Listening Section 4 về môi trường và điền từ còn thiếu:",
                "Rapid deforestation poses an immediate threat to tropical ______ across the region.",
                "Rapid deforestation poses an immediate threat to tropical biodiversity across the region.",
                "biodiversity",
                "n. (b___________ — đa dạng sinh học)",
                "'Biodiversity' (đa dạng sinh học) là thuật ngữ cốt lõi trong các bài giảng Sinh học & Môi trường Section 4."));

        q.add(listenFill("6.0-6.5",
                "🎧 Nghe bản tin đô thị và điền danh từ chỉ 'cơ sở hạ tầng':",
                "Expanding metro networks requires massive long-term investment in public ______.",
                "Expanding metro networks requires massive long-term investment in public infrastructure.",
                "infrastructure",
                "n. (i_____________ — cơ sở hạ tầng)",
                "'Infrastructure' (/ˈɪn.frəˌstrʌk.tʃɚ/) đi với cụm 'public/transport infrastructure' rất phổ biến ở Band 6.5+."));

        q.add(listenFill("6.0-6.5",
                "🎧 Nghe trích đoạn bài giảng năng lượng sạch và điền tính từ còn thiếu:",
                "Many coastal nations are transitioning rapidly toward ______ energy sources such as offshore wind.",
                "Many coastal nations are transitioning rapidly toward renewable energy sources such as offshore wind.",
                "renewable",
                "adj. (r________ — có thể tái tạo)",
                "'Renewable energy sources' (nguồn năng lượng tái tạo) là cụm từ cố định luôn xuất hiện trong đề thi IELTS."));

        q.add(listenFill("7.0-7.5",
                "🎧 Nghe bài giảng Công nghệ AI (Section 4) và điền tính từ học thuật:",
                "Generative artificial intelligence is transforming creative industries at an ______ pace.",
                "Generative artificial intelligence is transforming creative industries at an unprecedented pace.",
                "unprecedented",
                "adj. (u____________ — chưa từng có tiền lệ)",
                "'At an unprecedented pace' (với tốc độ chưa từng có tiền lệ) là cụm C1 cực hay cho cả Listening và Writing."));

        q.add(listenFill("7.0-7.5",
                "🎧 Nghe thảo luận học thuật về Y tế dự phòng và điền tính từ mô tả lối sống 'ít vận động':",
                "Medical researchers warn that a ______ lifestyle significantly elevates cardiovascular risk.",
                "Medical researchers warn that a sedentary lifestyle significantly elevates cardiovascular risk.",
                "sedentary",
                "adj. (s________ — ít vận động, ngồi nhiều)",
                "'A sedentary lifestyle' (lối sống ít vận động) là Collocation vàng chủ đề Sức khỏe trong IELTS."));

        q.add(listenFill("8.0-9.0+",
                "🎧 Nghe bài giảng Tâm lý học Band 8.5+ và điền danh từ chỉ 'sự tự mãn':",
                "Historical case studies demonstrate how early market dominance often breeds corporate ______.",
                "Historical case studies demonstrate how early market dominance often breeds corporate complacency.",
                "complacency",
                "n. (c__________ — sự tự mãn, chủ quan)",
                "'Breed complacency' (sinh ra sự tự mãn) là Collocation học thuật Band 8.5+ rất đắt giá."));

        // =====================================================================
        // 2. LISTENING - MULTIPLE CHOICE (Kahoot 4 Tiles: Distractor & Paraphrase)
        // =====================================================================
        q.add(listenMcq("4.5-5.5",
                "🎧 Nghe hội thoại đặt lịch (chú ý bẫy đổi ý phút chót!) và chọn ngày học viên chốt đăng ký:",
                "Học viên cuối cùng quyết định đăng ký lớp học bơi vào ngày nào?",
                "I originally wanted to join the Wednesday evening swimming class, actually wait—I have a seminar then, so let's book Thursday morning instead.",
                "[\"Tối thứ Tư (Wednesday evening)\",\"Sáng thứ Năm (Thursday morning)\",\"Tối thứ Năm (Thursday evening)\",\"Sáng thứ Tư (Wednesday morning)\"]",
                1,
                "Bẫy Distractor kinh điển trong IELTS Listening: người nói nêu 'Wednesday evening' trước nhưng dùng 'actually wait... instead' để đổi sang 'Thursday morning'."));

        q.add(listenMcq("6.0-6.5",
                "🎧 Nghe nhận xét của Giáo sư hướng dẫn (Section 3) và chọn đáp án Paraphrase đúng nhất:",
                "Giáo sư khuyên sinh viên nên điều chỉnh phần nào trong đề cương nghiên cứu?",
                "Your literature review is remarkably thorough, Liam, though I'm afraid the sample size of twenty participants is far too narrow to draw reliable conclusions.",
                "[\"Viết lại toàn bộ phần tổng quan tài liệu\",\"Mở rộng quy mô mẫu khảo sát lớn hơn\",\"Đổi hoàn toàn chủ đề nghiên cứu sang lĩnh vực khác\",\"Rút ngắn độ dài của phần kết luận\"]",
                1,
                "Giáo sư khen 'literature review is thorough' (tốt rồi), nhưng dùng 'though' để chỉ ra 'sample size... is far too narrow' -> cần mở rộng quy mô mẫu khảo sát."));

        q.add(listenMcq("6.0-6.5",
                "🎧 Nghe thông báo bảo tàng (Section 2) và chọn thông tin chính xác:",
                "Điều gì thay đổi đối với khách tham quan bảo tàng vào cuối tuần này?",
                "While admission to the main sculpture gallery remains free of charge, visitors wishing to enter the special Egyptian exhibition will need a timed ticket booked online.",
                "[\"Toàn bộ bảo tàng thu phí vé vào cửa cuối tuần này\",\"Phòng điêu khắc chính tạm đóng cửa để sửa chữa\",\"Triển lãm Ai Cập đặc biệt yêu cầu đặt vé theo khung giờ trực tuyến\",\"Khách có thể mua vé giấy trực tiếp tại quầy cho mọi khu vực\"]",
                2,
                "Khu điêu khắc chính vẫn miễn phí ('remains free'), riêng triển lãm Ai Cập cần 'a timed ticket booked online'."));

        q.add(listenMcq("7.0-7.5",
                "🎧 Nghe trích đoạn bài giảng Kinh tế học (Section 4) và chọn ý chính người nói nhấn mạnh:",
                "Theo diễn giả, yếu tố nào thực sự quyết định thành công của giao thông công cộng?",
                "Subsidizing ticket fares alone rarely persuades commuters to abandon private cars unless service frequency and last-mile connectivity are simultaneously upgraded.",
                "[\"Giảm giá vé về 0 đồng là giải pháp duy nhất cần thiết\",\"Chỉ trợ giá vé là chưa đủ nếu thiếu tần suất chuyến và kết nối chặng cuối\",\"Ô tô cá nhân nên bị cấm hoàn toàn trong nội đô\",\"Người đi làm không quan tâm tới chi phí vé tàu điện\"]",
                1,
                "Cấu trúc 'Subsidizing... alone rarely persuades... unless...' được Paraphrase thành: Chỉ trợ giá vé là chưa đủ nếu không nâng cấp đồng thời tần suất và kết nối chặng cuối."));

        q.add(listenMcq("7.0-7.5",
                "🎧 Nghe thảo luận nhóm nghiên cứu (Section 3) về thói quen đọc sách:",
                "Hai sinh viên đồng tình với nhau ở điểm nào về sách điện tử (e-books)?",
                "At first I assumed digital screens ruined reading comprehension, yet the data shows comprehension stays comparable for fiction—it's dense academic texts where print clearly wins.",
                "[\"Sách giấy vượt trội hơn màn hình số khi đọc tài liệu học thuật chuyên sâu\",\"Sách điện tử làm giảm khả năng hiểu ở mọi thể loại truyện\",\"Không có bất kỳ sự khác biệt nào giữa sách giấy và màn hình\",\"Sinh viên đại học đã ngừng đọc sách in hoàn toàn\"]",
                0,
                "Dữ liệu chỉ ra tiểu thuyết (fiction) tương đương nhau, nhưng với 'dense academic texts' (tài liệu học thuật dày đặc) thì sách in vượt trội rõ rệt ('print clearly wins')."));

        q.add(listenMcq("8.0-9.0+",
                "🎧 Nghe nhận định học thuật Band 8.5+ và xác định thái độ của diễn giả:",
                "Diễn giả đánh giá như thế nào về các chiến dịch 'trồng cây bù đắp carbon' của tập đoàn lớn?",
                "Corporate tree-planting pledges, while ostensibly laudable, often serve as a convenient distraction from the urgent imperative of phasing out fossil fuels at the source.",
                "[\"Ca ngợi tuyệt đối đây là giải pháp cứu khí hậu hiệu quả nhất\",\"Cho rằng bề ngoài đáng khen nhưng dễ làm chệch hướng khỏi việc cắt giảm nhiên liệu hóa thạch tận gốc\",\"Phản đối hoàn toàn việc trồng rừng tự nhiên trên thế giới\",\"Khẳng định các tập đoàn đã hoàn thành mục tiêu cắt giảm khí thải\"]",
                1,
                "Từ khóa C2 'ostensibly laudable' (bề ngoài có vẻ đáng khen) kết hợp 'convenient distraction from phasing out fossil fuels' thể hiện sự phê bình sắc sảo."));

        // =====================================================================
        // 3. WRITING - FILL IN THE BLANK (Academic Collocations & Paraphrasing)
        // =====================================================================
        q.add(writeFill("4.5-5.5",
                "✍️ Điền trạng từ chuẩn Writing Task 1 mang nghĩa 'lần lượt tương ứng theo thứ tự đã nêu':",
                "The percentages of commuters using buses and metro stood at 42% and 31%, ______.",
                "respectively",
                "adv. (r___________ — lần lượt tương ứng)",
                "'Respectively' giúp gộp số liệu của 2 đối tượng trong một câu cực kỳ gọn gàng và chuẩn phong cách IELTS Writing Task 1."));

        q.add(writeFill("6.0-6.5",
                "✍️ Điền động từ Band 6.5+ tạo thành Collocation chuẩn với 'carbon emissions' (kiềm chế/cắt giảm khí thải):",
                "Stringent environmental taxes must be enforced to curb carbon ______ from heavy industry.",
                "emissions|emission",
                "n. (e________ — khí thải)",
                "Cụm Collocation chuẩn mực trong Writing Task 2 chủ đề Môi trường là 'curb / reduce carbon emissions'."));

        q.add(writeFill("6.0-6.5",
                "✍️ Điền tính từ Band 6.5+ hoàn thiện cụm 'phát triển đô thị bền vững':",
                "Investing in green public spaces is vital for ______ urban development.",
                "sustainable",
                "adj. (s__________ — bền vững)",
                "'Sustainable urban development' (phát triển đô thị bền vững) là cụm danh từ học thuật ăn điểm trực tiếp ở tiêu chí Lexical Resource."));

        q.add(writeFill("7.0-7.5",
                "✍️ [Chuỗi Paraphrase Huy Forum] Điền động từ C1 chuẩn xác mang nghĩa 'giảm nhẹ tác động tiêu cực':",
                "Early warning systems and coastal mangroves can ______ the destructive impact of typhoons.",
                "mitigate|alleviate",
                "v. (m_______ — giảm thiểu rủi ro/tác hại)",
                "Theo phương pháp Huy Forum: 'mitigate' đi chuẩn xác với 'impact / risk / damage / effects' để thay cho 'reduce' ở Band 7.5–8.5."));

        q.add(writeFill("7.0-7.5",
                "✍️ Điền động từ C1 mang nghĩa 'làm trầm trọng thêm' vấn đề bất bình đẳng:",
                "Rising housing costs have ______ socioeconomic inequality in major metropolitan areas.",
                "exacerbated|aggravated",
                "v. (e__________ — chia quá khứ phân từ V3/ed sau 'have')",
                "Chú ý ngữ pháp: Sau trợ động từ 'have' cần V3/ed là 'exacerbated' (làm trầm trọng thêm vấn đề tiêu cực)."));

        q.add(writeFill("7.0-7.5",
                "✍️ Điền tính từ C1 đi với giới từ 'to' mang nghĩa 'gây tổn hại cho sức khỏe nhận thức':",
                "Excessive multitasking is proven to be ______ to deep cognitive focus.",
                "detrimental|harmful",
                "adj. (d__________ — có hại, đi với 'to')",
                "Cấu trúc 'be detrimental to + Noun' nâng cấp trực tiếp cho 'be bad for' trong IELTS Writing Task 2."));

        q.add(writeFill("7.0-7.5",
                "✍️ Điền tính từ C1 mang nghĩa 'không thể thiếu được' trong kỷ nguyên thông tin:",
                "Media literacy has become an ______ skill for citizens navigating digital news.",
                "indispensable",
                "adj. (i____________ — không thể thiếu, đứng sau mạo từ 'an')",
                "'An indispensable skill' (kỹ năng không thể thiếu) nâng cấp xuất sắc cho 'a very important skill'."));

        q.add(writeFill("8.0-9.0+",
                "✍️ [Band 8.5+ Writing] Điền danh từ C1/C2 mang nghĩa 'liều thuốc vạn năng / giải pháp cho mọi vấn đề':",
                "While online courses expand access, technology alone is no ______ for educational inequity.",
                "panacea",
                "n. (p______ — giải pháp vạn năng)",
                "Cấu trúc 'X alone is no panacea for Y' là mẫu câu phản biện (Hedging) cực kỳ tự nhiên của bài viết Band 8.5–9.0."));

        q.add(writeFill("8.0-9.0+",
                "✍️ [Band 9.0 Mastery] Điền danh từ C2 hoàn thành cụm 'thế lưỡng phân sai lầm' (false ______):",
                "Pitting economic prosperity against ecological preservation creates a false ______.",
                "dichotomy",
                "n. (d________ — sự phân đôi đối lập)",
                "'Create a false dichotomy' (tạo ra sự đối lập nhị nguyên sai lầm) là cách lập luận sắc bén bậc nhất khi đề bài bắt chọn 1 trong 2 cực đoan."));

        q.add(writeFill("8.0-9.0+",
                "✍️ [Band 9.0 Mastery] Điền tính từ C2 đi với 'with' mang nghĩa 'tương xứng với':",
                "Public funding for vocational schools should be ______ with their contribution to employment.",
                "commensurate",
                "adj. (c___________ — tương xứng, tỷ lệ thuận với)",
                "'Be commensurate with + Noun' (tương xứng với...) thể hiện độ chính xác từ vựng chuẩn Band 9.0."));

        // =====================================================================
        // 4. WRITING - MULTIPLE CHOICE (Kahoot 4 Tiles: Band 7.5-9.0 Sentence Upgrade)
        // =====================================================================
        q.add(writeMcq("4.5-5.5",
                "✍️ Chọn câu mô tả số liệu IELTS Writing Task 1 chính xác ngữ pháp nhất:",
                "Câu nào dưới đây diễn đạt đúng cấu trúc số liệu từ năm 2015 đến 2025?",
                "[\"There was a sharply increase in solar power output between 2015 and 2025.\",\"Solar power output experienced a sharp increase between 2015 and 2025.\",\"Solar power output was increased sharply by 40% from 2015 to 2025.\",\"The number of solar power output rose sharply during 2015 and 2025.\"]",
                1,
                "Lỗi kinh điển: 'a sharply increase' sai loại từ (cần tính từ 'sharp' trước danh từ 'increase'); 'was increased' sai bị động với nội động từ chỉ xu hướng tự nhiên; 'the number of' không đi với danh từ không đếm được 'output'."));

        q.add(writeMcq("6.0-6.5",
                "✍️ Chọn Collocation tự nhiên và chuẩn học thuật nhất cho IELTS Writing Task 2:",
                "Chính phủ nên ban hành các biện pháp nghiêm ngặt để giảm tỷ lệ tội phạm: 'Governments should ______ strict measures to deter crime.'",
                "[\"do\",\"make\",\"implement\",\"create\"]",
                2,
                "Với danh từ 'measures / policies / regulations', động từ học thuật đi kèm chuẩn xác là 'implement / enact / adopt / enforce', tuyệt đối không dùng 'do' hay 'make'."));

        q.add(writeMcq("6.0-6.5",
                "✍️ Chọn cách nối câu phức chuẩn ngữ pháp tránh lỗi Comma Splice (nối 2 câu bằng dấu phẩy):",
                "Câu nào dưới đây viết ĐÚNG ngữ pháp học thuật?",
                "[\"Public transport is affordable, however, many commuters still prefer cars.\",\"Although public transport is affordable, yet many commuters still prefer cars.\",\"Public transport is affordable; however, many commuters still prefer cars.\",\"Despite public transport is affordable, many commuters still prefer cars.\"]",
                2,
                "'However' là trạng từ liên kết, không phải liên từ nên phải đứng sau dấu chấm phẩy (; however,). Câu 'Although... yet' thừa từ, còn 'Despite' không cộng trực tiếp mệnh đề S+V."));

        q.add(writeMcq("7.0-7.5",
                "✍️ [Phương pháp Huy Forum] Tránh lạm dụng từ sai ngữ cảnh! Câu nào dùng từ 'mitigate' ĐÚNG chuẩn?",
                "Từ 'mitigate' chỉ đi với danh từ mang sắc thái tiêu cực (rủi ro/thiệt hại). Câu nào dùng ĐÚNG?",
                "[\"Regular exercise helps mitigate a person's body weight quickly.\",\"Green roofs help mitigate the urban heat island effect.\",\"Online shopping mitigates the number of traditional stores.\",\"The company mitigated its product prices by twenty percent.\"]",
                1,
                "Chuẩn Huy Forum: Không dùng 'mitigate' thay bừa cho 'reduce' khi nói về cân nặng, số lượng cửa hàng hay giá bán! 'Mitigate' chỉ đi với tác hại/vấn đề xấu như 'the urban heat island effect'."));

        q.add(writeMcq("7.0-7.5",
                "✍️ Chọn câu rút gọn Mệnh đề phân từ (Participle Clause) chuẩn Band 7.5+ (không mắc lỗi lệch chủ ngữ):",
                "Câu nào rút gọn mệnh đề phân từ ĐÚNG ngữ pháp?",
                "[\"Faced with rising sea levels, coastal cities are investing heavily in seawalls.\",\"Walking through the museum, the ancient paintings impressed the tourists.\",\"Having polluted the river for years, strict fines were imposed on the factory.\",\"Equipped with high-speed internet, remote learning has become effortless for students.\"]",
                0,
                "Mệnh đề phân từ đầu câu phải có CÙNG CHỦ NGỮ với mệnh đề chính: Ai đối mặt với nước biển dâng? -> 'coastal cities' (Đúng!). Các câu kia đều mắc lỗi Dangling Participle (tranh không biết đi bộ, tiền phạt không gây ô nhiễm, việc học không được trang bị internet)."));

        q.add(writeMcq("8.0-9.0+",
                "✍️ [Band 8.5+ Nominalization] Chọn cách Danh từ hóa nâng độ trang trọng học thuật xuất sắc nhất:",
                "Nâng cấp câu cơ bản: 'Because more people move to big cities quickly, hospitals and schools get overloaded.'",
                "[\"Because of people moving fastly to big cities, hospitals and schools are too full.\",\"Rapid urban migration places immense strain on municipal healthcare and educational infrastructure.\",\"Moving quickly to metropolis makes a big pressure for hospitals and schools.\",\"The fastly movement of citizens into cities causes overloading for public places.\"]",
                1,
                "Câu Band 8.5+ chuyển mệnh đề dài dòng thành cụm danh từ học thuật súc tích 'Rapid urban migration' + Collocation chuẩn 'places immense strain on municipal... infrastructure'."));

        q.add(writeMcq("8.0-9.0+",
                "✍️ [Band 9.0 Inversion] Chọn cấu trúc Đảo ngữ học thuật với 'Not only' chính xác tuyệt đối:",
                "Câu nào triển khai Đảo ngữ nhấn mạnh ĐÚNG ngữ pháp trong Writing Task 2?",
                "[\"Not only early childhood education fosters cognitive growth, but it also narrows social gaps.\",\"Not only does early childhood education foster cognitive growth, but it also narrows social disparities.\",\"Not only does early childhood education fosters cognitive growth, it also narrows social gaps.\",\"Not only is early childhood education foster cognitive growth, but also narrows social disparities.\"]",
                1,
                "Khi 'Not only' đứng đầu câu, mệnh đề đầu phải đảo trợ động từ lên trước chủ ngữ và động từ chính giữ nguyên mẫu: 'Not only DOES [S] FOSTER..., but it also narrows...'"));

        q.add(writeMcq("8.0-9.0+",
                "✍️ [Band 9.0 Hedging & Counter-Argument] Chọn câu mở đoạn Nhượng bộ – Phản biện tinh tế nhất:",
                "Cách viết nào thể hiện tư duy phản biện khách quan chuẩn Band 9.0 (không vơ đũa cả nắm)?",
                "[\"Everybody knows that banning cars is 100% impossible and completely stupid in modern cities.\",\"Granted, an outright ban on private vehicles may prove disruptive initially; nevertheless, phased low-emission zones offer a pragmatic compromise.\",\"Although some people think banning cars is bad, I totally disagree and think cars must vanish tomorrow.\",\"It is undeniable truth that private cars only bring terrible disasters to every single citizen.\"]",
                1,
                "Bài viết 9.0 luôn dùng Hedging ('may prove disruptive initially') kết hợp Nhượng bộ ('Granted, ...; nevertheless, ...') và giải pháp thực tế ('phased low-emission zones offer a pragmatic compromise') thay vì khẳng định cực đoan 100%."));

        return q;
    }

    private static PvpQuestionEntity listenFill(
            String band, String promptVi, String text, String audio,
            String answers, String hintVi, String explanationVi
    ) {
        PvpQuestionEntity e = new PvpQuestionEntity();
        e.setSkill("LISTENING");
        e.setQuestionType("FILL_BLANK");
        e.setBandLevel(band);
        e.setPromptVi(promptVi);
        e.setQuestionText(text);
        e.setAudioScript(audio);
        e.setCorrectOptionIndex(-1);
        e.setAcceptedAnswers(answers);
        e.setHintVi(hintVi);
        e.setExplanationVi(explanationVi);
        e.setTimeLimitSec(22);
        e.setBasePoints(1000);
        return e;
    }

    private static PvpQuestionEntity listenMcq(
            String band, String promptVi, String text, String audio,
            String optionsJson, int correctIdx, String explanationVi
    ) {
        PvpQuestionEntity e = new PvpQuestionEntity();
        e.setSkill("LISTENING");
        e.setQuestionType("MCQ");
        e.setBandLevel(band);
        e.setPromptVi(promptVi);
        e.setQuestionText(text);
        e.setAudioScript(audio);
        e.setOptionsJson(optionsJson);
        e.setCorrectOptionIndex(correctIdx);
        e.setExplanationVi(explanationVi);
        e.setTimeLimitSec(20);
        e.setBasePoints(1000);
        return e;
    }

    private static PvpQuestionEntity writeFill(
            String band, String promptVi, String text,
            String answers, String hintVi, String explanationVi
    ) {
        PvpQuestionEntity e = new PvpQuestionEntity();
        e.setSkill("WRITING");
        e.setQuestionType("FILL_BLANK");
        e.setBandLevel(band);
        e.setPromptVi(promptVi);
        e.setQuestionText(text);
        e.setCorrectOptionIndex(-1);
        e.setAcceptedAnswers(answers);
        e.setHintVi(hintVi);
        e.setExplanationVi(explanationVi);
        e.setTimeLimitSec(22);
        e.setBasePoints(1000);
        return e;
    }

    private static PvpQuestionEntity writeMcq(
            String band, String promptVi, String text,
            String optionsJson, int correctIdx, String explanationVi
    ) {
        PvpQuestionEntity e = new PvpQuestionEntity();
        e.setSkill("WRITING");
        e.setQuestionType("MCQ");
        e.setBandLevel(band);
        e.setPromptVi(promptVi);
        e.setQuestionText(text);
        e.setOptionsJson(optionsJson);
        e.setCorrectOptionIndex(correctIdx);
        e.setExplanationVi(explanationVi);
        e.setTimeLimitSec(20);
        e.setBasePoints(1000);
        return e;
    }
}
