import type { MockExamItem } from '../types/hocnhanh.ts';

export const THPTQG_CHEMISTRY_EXAM: MockExamItem = {
  id: 'exam-hoa-2026',
  title: 'Đề thi thử THPT Quốc Gia 2025–2026 môn Hóa học (Chuẩn cấu trúc Bộ GD&ĐT)',
  subject: 'Hóa học',
  grade: 'Lớp 12',
  year: '2025–2026',
  examCode: 'Mã đề 0301',
  structureLabel: '18 Trắc nghiệm + 4 Đúng/Sai (16 ý) + 6 Trả lời ngắn',
  durationMinutes: 50,
  difficulty: 'Chuẩn THPTQG',
  scoringWeights: { mcqPoints: 0.25, shortAnswerPoints: 0.25 },
  showOnHome: true,
  order: 3,
  questions: [
    {
      sectionTitle: 'PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (18 câu — 4,5 điểm)',
      question: 'Tên gọi theo danh pháp thay thế (IUPAC) của ester CH₃COOC₂H₅ là:',
      options: ['Methyl acetate', 'Ethyl acetate', 'Ethyl formate', 'Propyl acetate'],
      correctIndex: 1,
      explanation: 'Gốc ancol -C₂H₅ là ethyl, gốc axit CH₃COO- là acetate ⇒ Ethyl acetate.',
    },
    {
      question: 'Thủy phân hoàn toàn chất béo (triglyceride) trong dung dịch NaOH đun nóng thu được muối sodium của acid béo và:',
      options: ['Ethanol', 'Glycerol', 'Ethylene glycol', 'Methanol'],
      correctIndex: 1,
      explanation: 'Chất béo là triester của glycerol C₃H₅(OH)₃ với các acid béo.',
    },
    {
      question: 'Carbohydrate nào sau đây thuộc loại disaccharide?',
      options: ['Glucose', 'Fructose', 'Saccharose', 'Cellulose'],
      correctIndex: 2,
      explanation: 'Saccharose (C₁₂H₂₂O₁₁) là disaccharide gồm 1 đơn vị α-glucose liên kết với 1 đơn vị β-fructose.',
    },
    {
      question: 'Thuốc thử dùng để phân biệt dung dịch glucose và dung dịch saccharose bằng phản ứng tráng bạc là:',
      options: ['Dung dịch NaCl', 'Thuốc thử Tollens (AgNO₃/NH₃)', 'Dung dịch HCl', 'Quỳ tím'],
      correctIndex: 1,
      explanation: 'Glucose có nhóm -CHO nên tham gia phản ứng tráng bạc với thuốc thử Tollens tạo kết tủa Ag; saccharose không có phản ứng này.',
    },
    {
      question: 'Dung dịch chất nào sau đây làm quỳ tím chuyển sang màu xanh?',
      options: ['Aniline (C₆H₅NH₂)', 'Glycine (H₂N-CH₂-COOH)', 'Methylamine (CH₃NH₂)', 'Glutamic acid'],
      correctIndex: 2,
      explanation: 'Methylamine là amine no có tính base mạnh hơn NH₃ nên làm quỳ tím hóa xanh.',
    },
    {
      question: 'Số liên kết peptide có trong một phân tử tetrapeptide Gly-Ala-Val-Gly là:',
      options: ['2', '3', '4', '5'],
      correctIndex: 1,
      explanation: 'Một n-peptide mạch hở có (n - 1) liên kết peptide ⇒ tetrapeptide có 4 - 1 = 3 liên kết peptide.',
    },
    {
      question: 'Polymer nào sau đây được điều chế bằng phản ứng trùng hợp?',
      options: ['Nylon-6,6', 'Poly(vinyl chloride) (PVC)', 'Poly(ethylene terephthalate)', 'Tơ lapsan'],
      correctIndex: 1,
      explanation: 'PVC được điều chế bằng phản ứng trùng hợp vinyl chloride (CH₂=CHCl).',
    },
    {
      question: 'Vật liệu polymer nào sau đây thuộc loại tơ bán tổng hợp (tơ nhân tạo)?',
      options: ['Tơ tằm', 'Tơ visco', 'Tơ nylon-6,6', 'Tơ nitron'],
      correctIndex: 1,
      explanation: 'Tơ visco và tơ cellulose acetate là tơ bán tổng hợp (chế biến hóa học từ cellulose thiên nhiên).',
    },
    {
      question: 'Trong pin Galvani Zn–Cu hoạt động bình thường, quá trình xảy ra ở cực âm (anode) là:',
      options: ['Cu²⁺ + 2e → Cu', 'Zn → Zn²⁺ + 2e', 'Cu → Cu²⁺ + 2e', 'Zn²⁺ + 2e → Zn'],
      correctIndex: 1,
      explanation: 'Trong pin điện hóa, anode là cực âm — nơi xảy ra quá trình oxi hóa kim loại hoạt động hơn: Zn → Zn²⁺ + 2e.',
    },
    {
      question: 'Khi điện phân dung dịch CuSO₄ với điện cực trơ (graphite), kim loại thu được ở cathode là:',
      options: ['S', 'Cu', 'H₂', 'O₂'],
      correctIndex: 1,
      explanation: 'Ở cathode (cực âm), ion Cu²⁺ bị khử trước H₂O tạo kim loại Cu bám lên điện cực.',
    },
    {
      question: 'Kim loại nào sau đây có tính dẫn điện tốt nhất ở điều kiện thường?',
      options: ['Al', 'Cu', 'Ag', 'Au'],
      correctIndex: 2,
      explanation: 'Thứ tự dẫn điện giảm dần: Ag > Cu > Au > Al > Fe.',
    },
    {
      question: 'Phương pháp thích hợp nhất để tách kim loại nhôm (Al) trong công nghiệp từ quặng bauxite (Al₂O₃) là:',
      options: ['Thủy luyện', 'Nhiệt luyện bằng CO', 'Điện phân nóng chảy', 'Điện phân dung dịch'],
      correctIndex: 2,
      explanation: 'Al là kim loại hoạt động mạnh nên chỉ điều chế bằng phương pháp điện phân nóng chảy Al₂O₃ (có mặt cryolite).',
    },
    {
      question: 'Hiện tượng một thanh thép bị gỉ nhanh hơn khi tiếp xúc với nước muối là ví dụ điển hình của:',
      options: ['Ăn mòn hóa học', 'Ăn mòn điện hóa', 'Phản ứng trùng ngưng', 'Sự thăng hoa'],
      correctIndex: 1,
      explanation: 'Thép là hợp kim Fe–C tiếp xúc trực tiếp với dung dịch chất điện li (nước muối) tạo vô số pin điện hóa nhỏ gây ăn mòn điện hóa.',
    },
    {
      question: 'Chất nào sau đây có công thức NaHCO₃, thường được dùng làm bột nở trong thực phẩm và thuốc giảm đau dạ dày?',
      options: ['Soda', 'Baking soda', 'Xút ăn da', 'Đá vôi'],
      correctIndex: 1,
      explanation: 'NaHCO₃ (sodium hydrogencarbonate) là baking soda.',
    },
    {
      question: 'Nước cứng tạm thời chứa các ion nào sau đây cùng với Ca²⁺ và Mg²⁺?',
      options: ['Cl⁻ và SO₄²⁻', 'HCO₃⁻', 'NO₃⁻', 'CO₃²⁻'],
      correctIndex: 1,
      explanation: 'Nước cứng tạm thời gây ra bởi muối hydrogencarbonate Ca(HCO₃)₂ và Mg(HCO₃)₂ (chứa ion HCO₃⁻).',
    },
    {
      question: 'Kim loại nào sau đây thuộc dãy kim loại chuyển tiếp thứ nhất?',
      options: ['Na', 'Ca', 'Fe', 'Al'],
      correctIndex: 2,
      explanation: 'Fe (Z = 26) thuộc nhóm VIIIB, chu kỳ 4 — dãy kim loại chuyển tiếp thứ nhất (từ Sc đến Cu/Zn).',
    },
    {
      question: 'Trong phức chất [Cu(NH₃)₄](OH)₂, phối tử (ligand) và số phối trí của nguyên tử trung tâm Cu²⁺ lần lượt là:',
      options: ['OH⁻ và 2', 'NH₃ và 4', 'NH₃ và 2', 'Cu²⁺ và 4'],
      correctIndex: 1,
      explanation: 'Trong cầu nội [Cu(NH₃)₄]²⁺, nguyên tử trung tâm là Cu²⁺ liên kết với 4 phối tử NH₃ ⇒ số phối trí bằng 4.',
    },
    {
      question: 'Ở điều kiện chuẩn (25 °C, 1 bar), thể tích của 0,2 mol khí H₂ bằng:',
      options: ['4,480 lít', '4,958 lít', '2,479 lít', '2,240 lít'],
      correctIndex: 1,
      explanation: 'Theo chương trình GDPT 2018, 1 mol khí ở đkc (25 °C, 1 bar) có V = 24,79 lít ⇒ 0,2 × 24,79 = 4,958 lít.',
    },
  ],
  trueFalseQuestions: [
    {
      prompt:
        'Câu 1. Tiến hành thí nghiệm điều chế ethyl acetate trong phòng thí nghiệm bằng cách đun hồi lưu hỗn hợp gồm 6,0 gam acetic acid (CH₃COOH) và 6,9 gam ethanol (C₂H₅OH) có mặt H₂SO₄ đặc làm xúc tác.',
      statements: [
        {
          label: 'a',
          text: 'H₂SO₄ đặc vừa đóng vai trò chất xúc tác vừa có tác dụng hút nước làm cân bằng chuyển dịch theo chiều thuận.',
          isTrue: true,
          explanation: 'Phản ứng ester hóa là phản ứng thuận nghịch tạo nước; H₂SO₄ đặc hút nước giúp tăng hiệu suất tạo ester ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Số mol ban đầu của acetic acid là 0,10 mol và của ethanol là 0,15 mol.',
          isTrue: true,
          explanation: 'n(CH₃COOH) = 6,0/60 = 0,10 mol; n(C₂H₅OH) = 6,9/46 = 0,15 mol ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Nếu hiệu suất phản ứng ester hóa đạt 70% thì khối lượng ethyl acetate thu được là 6,16 gam.',
          isTrue: true,
          explanation: 'Tính theo chất ít hơn (CH₃COOH = 0,10 mol): m(ester) = 0,10 × 0,70 × 88 = 6,16 gam ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Sau phản ứng, ethyl acetate tan hoàn toàn trong dung dịch NaCl bão hòa tạo thành hỗn hợp đồng nhất.',
          isTrue: false,
          explanation: 'Ethyl acetate rất ít tan trong nước muối bão hòa và nhẹ hơn nước nên tách thành lớp nổi ở phía trên ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 2. Cho giá trị thế điện cực chuẩn của hai cặp oxi hóa – khử ở 25 °C như sau: E°(Zn²⁺/Zn) = -0,762 V và E°(Cu²⁺/Cu) = +0,340 V. Thiết lập một pin Galvani chuẩn Zn–Cu.',
      statements: [
        {
          label: 'a',
          text: 'Điện cực kẽm (Zn) đóng vai trò là cực âm (anode) và điện cực đồng (Cu) đóng vai trò là cực dương (cathode).',
          isTrue: true,
          explanation: 'E°(Zn²⁺/Zn) < E°(Cu²⁺/Cu) nên Zn là anode (cực âm), Cu là cathode (cực dương) ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Sức điện động chuẩn của pin Galvani Zn–Cu là 1,102 V.',
          isTrue: true,
          explanation: 'E°pin = E°cathode - E°anode = +0,340 - (-0,762) = 1,102 V ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Trong quá trình pin hoạt động, dòng electron ở mạch ngoài di chuyển từ điện cực Cu sang điện cực Zn.',
          isTrue: false,
          explanation: 'Electron giải phóng ở anode (Zn) và chạy qua dây dẫn ngoài tới cathode (Cu) ⇒ Mệnh đề ngược chiều ⇒ Sai.',
        },
        {
          label: 'd',
          text: 'Khi pin hoạt động, khối lượng thanh Zn giảm dần còn khối lượng thanh Cu tăng dần.',
          isTrue: true,
          explanation: 'Zn tan ra thành Zn²⁺ nên khối lượng giảm; Cu²⁺ nhận e bám lên thanh Cu nên khối lượng tăng ⇒ Đúng.',
        },
      ],
    },
    {
      prompt:
        'Câu 3. Thực hiện phản ứng điện phân dung dịch CuSO₄ bằng điện cực trơ với cường độ dòng điện không đổi I = 2 A trong thời gian t = 1930 giây (cho hằng số Faraday F = 96 500 C/mol).',
      statements: [
        {
          label: 'a',
          text: 'Tổng số mol electron trao đổi tại các điện cực trong quá trình điện phân là 0,04 mol.',
          isTrue: true,
          explanation: 'n_e = (I·t)/F = (2 × 1930)/96500 = 0,04 mol ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Nếu CuSO₄ còn dư thì khối lượng kim loại Cu bám lên cathode là 1,28 gam.',
          isTrue: true,
          explanation: 'n(Cu) = n_e / 2 = 0,02 mol ⇒ m(Cu) = 0,02 × 64 = 1,28 gam ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Tại anode xảy ra quá trình oxi hóa nước sinh ra khí H₂.',
          isTrue: false,
          explanation: 'Tại anode (cực dương) xảy ra sự oxi hóa H₂O tạo khí O₂ và ion H⁺: 2H₂O → O₂ + 4H⁺ + 4e ⇒ Sai.',
        },
        {
          label: 'd',
          text: 'Trong quá trình điện phân dung dịch CuSO₄, giá trị pH của dung dịch giảm dần.',
          isTrue: true,
          explanation: 'Phản ứng tạo ra H₂SO₄ (ion H⁺ tăng) nên pH dung dịch giảm dần ⇒ Đúng.',
        },
      ],
    },
    {
      prompt:
        'Câu 4. Cho hai hợp chất hữu cơ chứa nitrogen là Glycine (H₂N-CH₂-COOH) và Alanine (CH₃-CH(NH₂)-COOH).',
      statements: [
        {
          label: 'a',
          text: 'Cả Glycine và Alanine đều là các α-amino acid và có tính chất lưỡng tính.',
          isTrue: true,
          explanation: 'Nhóm -NH₂ đều gắn ở cacbon vị trí số 2 (α) và phân tử vừa có nhóm base -NH₂ vừa có nhóm acid -COOH ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Ở điều kiện thường, Glycine và Alanine là các chất lỏng dễ bay hơi và ít tan trong nước.',
          isTrue: false,
          explanation: 'Amino acid tồn tại ở dạng ion lưỡng cực nên là chất rắn kết tinh, nhiệt độ nóng chảy cao và dễ tan trong nước ⇒ Sai.',
        },
        {
          label: 'c',
          text: 'Từ Glycine và Alanine có thể tạo tối đa 2 dipeptide khác nhau đều chứa cả hai gốc amino acid này.',
          isTrue: true,
          explanation: 'Hai dipeptide là Gly-Ala và Ala-Gly ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Dung dịch Gly-Ala cho phản ứng màu biuret tạo phức màu tím đặc trưng với Cu(OH)₂ trong môi trường kiềm.',
          isTrue: false,
          explanation: 'Phản ứng màu biuret chỉ xảy ra từ TRIPEPTIDE trở lên (có ít nhất 2 liên kết peptide); dipeptide không có phản ứng màu biuret ⇒ Sai.',
        },
      ],
    },
  ],
  shortAnswerQuestions: [
    {
      question: 'Câu 1. Có bao nhiêu đồng phân cấu tạo ester ứng với công thức phân tử C₄H₈O₂?',
      correctAnswer: '4',
      acceptedAnswers: ['4'],
      unit: 'đồng phân',
      explanation: 'Gồm 4 ester: HCOOCH₂CH₂CH₃, HCOOCH(CH₃)₂, CH₃COOC₂H₅ và C₂H₅COOCH₃.',
    },
    {
      question:
        'Câu 2. Lên men hoàn toàn 18 gam glucose thành ethanol (C₂H₅OH) và khí CO₂ với hiệu suất 80%. Tính khối lượng ethanol thu được (đơn vị: gam, làm tròn đến hàng phần trăm).',
      correctAnswer: '7.36',
      acceptedAnswers: ['7.36', '7,36'],
      unit: 'g',
      explanation: 'n(glucose) = 18/180 = 0,1 mol ⇒ n(C₂H₅OH) = 2 × 0,1 × 0,8 = 0,16 mol ⇒ m = 0,16 × 46 = 7,36 gam.',
    },
    {
      question:
        'Câu 3. Cho 5,6 gam bột Fe tác dụng hoàn toàn với dung dịch HCl loãng dư. Tính thể tích khí H₂ thu được ở điều kiện chuẩn 25 °C, 1 bar (đơn vị: lít, làm tròn đến hàng phần trăm).',
      correctAnswer: '2.48',
      acceptedAnswers: ['2.48', '2,48', '2.479', '2,479'],
      unit: 'lít',
      explanation: 'n(Fe) = 5,6/56 = 0,1 mol ⇒ n(H₂) = 0,1 mol ⇒ V = 0,1 × 24,79 = 2,479 ≈ 2,48 lít.',
    },
    {
      question:
        'Câu 4. Cho các thế điện cực chuẩn: E°(Mg²⁺/Mg) = -2,356 V và E°(Ag⁺/Ag) = +0,799 V. Tính sức điện động chuẩn của pin điện hóa Mg–Ag (đơn vị: V, làm tròn đến hàng phần trăm).',
      correctAnswer: '3.16',
      acceptedAnswers: ['3.16', '3,16', '3.155', '3,155'],
      unit: 'V',
      explanation: 'E°pin = E°(Ag⁺/Ag) - E°(Mg²⁺/Mg) = 0,799 - (-2,356) = 3,155 V ≈ 3,16 V.',
    },
    {
      question:
        'Câu 5. Để xác định nồng độ dung dịch FeSO₄ trong môi trường H₂SO₄ loãng, người ta chuẩn độ 10,0 mL dung dịch FeSO₄ thấy dùng vừa hết 12,0 mL dung dịch KMnO₄ 0,02 M. Tính nồng độ mol (M) của dung dịch FeSO₄.',
      correctAnswer: '0.12',
      acceptedAnswers: ['0.12', '0,12'],
      unit: 'M',
      explanation: 'Bảo toàn e: n(Fe²⁺) = 5·n(MnO₄⁻) ⇒ 10 × C_M = 5 × 12 × 0,02 = 1,2 ⇒ C_M = 0,12 M.',
    },
    {
      question:
        'Câu 6. Trong số các chất sau: polyethylene (PE), poly(vinyl chloride) (PVC), tinh bột, nylon-6,6, cao su buna. Có bao nhiêu chất là polymer tổng hợp?',
      correctAnswer: '4',
      acceptedAnswers: ['4'],
      unit: 'chất',
      explanation: '4 polymer tổng hợp là PE, PVC, nylon-6,6 và cao su buna (tinh bột là polymer thiên nhiên).',
    },
  ],
};

const ENG_AD_PASSAGE = `SUMMER DIGITAL SKILLS BOOTCAMP FOR HIGH SCHOOLERS
Are you ready to upgrade your academic toolkit before entering university? Join our 4-week (1) ______ programme designed specifically for Grade 11 and 12 students!
During the course, participants will learn how (2) ______ research papers efficiently, build interactive presentations, and apply AI study assistants responsibly. All workshops are led by experienced university mentors (3) ______ directly with national exam candidates every year.
Students who register before May 15th will receive a 20% discount (4) ______ the standard tuition fee. Don't miss this chance to (5) ______ a head start on your university journey and connect with (6) ______ peers nationwide!`;

const ENG_LEAFLET_PASSAGE = `PROTECT OUR URBAN GREEN SPACES — ACT TODAY!
Urban parks play a vital role in cooling cities and supporting mental wellbeing, yet (7) ______ green zones are shrinking rapidly due to uncontrolled construction.
What You Can Do Every Week:
• (8) ______ single-use plastic bottles whenever you visit community parks; bring a reusable flask instead.
• Join our weekend clean-up drives to remove litter and (9) ______ native trees along neighborhood walkways.
• (10) ______ the limited space in apartment buildings, residents can still grow herbs and small plants on balconies.
• Report illegal waste dumping promptly so local authorities can take timely (11) ______ .
Remember: even a small (12) ______ of daily effort from each student creates a cleaner, healthier city for everyone!`;

const ENG_CLOZE_PASSAGE = `ARTIFICIAL INTELLIGENCE IN PERSONALIZED EXAM PREPARATION
In recent years, artificial intelligence has transformed how high school students prepare for national university entrance examinations. Unlike traditional one-size-fits-all revision books, adaptive learning platforms analyze each learner's performance in real time, (18) ______.
One major advantage of these systems is immediate feedback. When a student solves a challenging physics or calculus problem incorrectly, (19) ______. Rather than simply revealing the final answer, well-designed AI tutors guide learners through each logical step so they genuinely understand the underlying concept.
Furthermore, AI-powered study planners help teenagers manage severe pre-exam stress. (20) ______, these tools divide heavy syllabuses into realistic 45-minute focus blocks combined with spaced repetition reminders.
Nevertheless, educators caution that technology cannot replace human discipline. Students (21) ______ often fail to develop independent problem-solving resilience during real timed exams. Therefore, (22) ______ remains the golden formula for achieving top academic results.`;

const ENG_READ1_PASSAGE = `Vertical forests—high-rise buildings covered with hundreds of trees and thousands of shrubs—have emerged as one of the most striking innovations in sustainable urban architecture. Pioneered in Milan with the famous Bosco Verticale towers in 2014, the concept aims to bring biodiversity back into densely populated metropolitan areas without consuming extra horizontal land.
Each balcony on a vertical forest tower is structurally reinforced to carry deep soil beds and mature plants selected carefully by botanists. These living facades do far more than improve a city's skyline. During hot summer months, dense foliage shades glass windows and cools surrounding air through transpiration, reducing indoor air-conditioning demand by up to 30 percent. In addition, the plants absorb carbon dioxide, trap fine dust particles, and buffer traffic noise from busy streets below.
Despite these impressive environmental benefits, vertical forests face practical criticisms. Designing wind-resistant balconies, automated drip-irrigation systems, and specialized drainage significantly raises construction costs compared with conventional skyscrapers. Maintaining the trees also requires trained "flying gardeners" who rappel down building exteriors to prune branches safely. Critics argue that such developments sometimes cater primarily to wealthy residents rather than addressing affordable housing shortages.
Even so, architects in Singapore, Nanjing, and Eindhoven are adapting the model for public housing and university campuses by using lighter native vegetation and modular planters. If maintenance costs continue to fall, vertical greenery could shift from a luxury architectural showcase into an everyday shield against urban heat islands.`;

const ENG_READ2_PASSAGE = `[I] In an era of constant smartphone notifications, sustaining deep concentration for more than twenty minutes has become remarkably difficult for high school students. [II] Cognitive neuroscientists refer to the habit of rapidly switching between textbooks, chat messages, and short-form videos as "continuous partial attention." [III] While many teenagers proudly believe they are efficient multitaskers, brain-imaging studies tell a starkly different story. [IV]
Every time a student pauses a math proof to glance at an incoming message, the brain incurs what psychologist Sophie Leroy terms "attention residue." Even after putting the phone face down, a substantial portion of working memory remains preoccupied with the unresolved conversation for up to fifteen minutes. Consequently, students who study beside active social media feeds not only take nearly 40 percent longer to complete identical assignments, but also score significantly lower on delayed recall tests the following week.
Fortunately, attention is not a fixed genetic trait; it is a trainable cognitive skill. Controlled classroom experiments show that structured focus intervals—such as studying offline for 25 to 45 minutes followed by a screen-free five-minute movement break—rapidly rebuild mental stamina. Equally effective is "active recall," in which learners close their notes and retrieve formulas or arguments from memory instead of passively highlighting pages.
Schools and families also play a decisive role in reshaping study environments. Placing phones in another room during evening revision removes the visual cue that triggers unconscious checking. When students pair distraction-free environments with clear session goals, deep focus stops feeling like painful willpower and gradually becomes a rewarding daily rhythm.`;

export const THPTQG_ENGLISH_EXAM: MockExamItem = {
  id: 'exam-anh-2026',
  title: 'Đề thi thử THPT Quốc Gia 2025–2026 môn Tiếng Anh (Chuẩn 40 câu Bộ GD&ĐT)',
  subject: 'Tiếng Anh',
  grade: 'Lớp 12',
  year: '2025–2026',
  examCode: 'Mã đề 1101',
  structureLabel: '40 câu trắc nghiệm (Điền thông báo, Tờ rơi, Sắp xếp, Đọc điền, 2 Bài Đọc hiểu)',
  durationMinutes: 50,
  difficulty: 'Chuẩn THPTQG',
  scoringWeights: { mcqPoints: 0.25, shortAnswerPoints: 0.25 },
  showOnHome: true,
  order: 4,
  questions: [
    // PART 1: Advertisement (Q1-6)
    {
      sectionTitle: 'Read the following advertisement and mark the letter A, B, C, or D (Questions 1–6)',
      passage: ENG_AD_PASSAGE,
      question: 'Question 1: Choose the best word form for blank (1).',
      options: ['intensify', 'intensive', 'intensity', 'intensively'],
      correctIndex: 1,
      explanation: 'Trước danh từ "programme" cần tính từ ⇒ "intensive" (chuyên sâu).',
    },
    {
      question: 'Question 2: Choose the best grammatical structure for blank (2).',
      options: ['organizing', 'to organize', 'organized', 'organize'],
      correctIndex: 1,
      explanation: 'Cấu trúc "learn how + to-V" (học cách làm gì) ⇒ "to organize".',
    },
    {
      question: 'Question 3: Choose the best reduced relative clause for blank (3).',
      options: ['working', 'worked', 'to working', 'work'],
      correctIndex: 0,
      explanation: 'Rút gọn mệnh đề quan hệ mang nghĩa chủ động ("who work") ⇒ V-ing ("working").',
    },
    {
      question: 'Question 4: Choose the best preposition for blank (4).',
      options: ['at', 'on', 'with', 'about'],
      correctIndex: 1,
      explanation: 'Cụm cố định: "a discount on something" (giảm giá cho khoản gì).',
    },
    {
      question: 'Question 5: Choose the best verb collocation for blank (5).',
      options: ['do', 'get', 'create', 'bring'],
      correctIndex: 1,
      explanation: 'Collocation chuẩn: "get a head start on sth" (có bước khởi đầu thuận lợi hơn).',
    },
    {
      question: 'Question 6: Choose the best word order for blank (6).',
      options: [
        'motivated ambitious young',
        'young motivated ambitious',
        'ambitious motivated young',
        'ambitious young motivated',
      ],
      correctIndex: 2,
      explanation: 'Trật tự tính từ OSASCOMP: Opinion (ambitious, motivated) đứng trước Age (young) ⇒ "ambitious motivated young peers".',
    },
    // PART 2: Leaflet (Q7-12)
    {
      sectionTitle: 'Read the following leaflet and mark the letter A, B, C, or D (Questions 7–12)',
      passage: ENG_LEAFLET_PASSAGE,
      question: 'Question 7: Choose the correct determiner for blank (7).',
      options: ['much', 'many', 'another', 'each'],
      correctIndex: 1,
      explanation: '"green zones" là danh từ đếm được số nhiều ⇒ dùng "many".',
    },
    {
      question: 'Question 8: Choose the best phrasal verb for blank (8).',
      options: ['Cut down on', 'Put up with', 'Look up to', 'Run out of'],
      correctIndex: 0,
      explanation: '"Cut down on" = cắt giảm (chai nhựa dùng một lần).',
    },
    {
      question: 'Question 9: Choose the most suitable verb for blank (9).',
      options: ['harvest', 'plant', 'manufacture', 'demolish'],
      correctIndex: 1,
      explanation: '"plant native trees" = trồng cây bản địa.',
    },
    {
      question: 'Question 10: Choose the best linking phrase for blank (10).',
      options: ['Because of', 'Despite', 'In addition to', 'Instead of'],
      correctIndex: 1,
      explanation: 'Hai vế mang nghĩa tương phản (dù diện tích hạn chế, cư dân vẫn trồng được cây) + cụm danh từ ⇒ "Despite".',
    },
    {
      question: 'Question 11: Choose the right collocation for blank (11).',
      options: ['action', 'effort', 'notice', 'effect'],
      correctIndex: 0,
      explanation: 'Collocation: "take timely action" (hành động kịp thời).',
    },
    {
      question: 'Question 12: Choose the correct quantifier noun for blank (12).',
      options: ['number', 'amount', 'variety', 'range'],
      correctIndex: 1,
      explanation: '"daily effort" là danh từ không đếm được ⇒ "a small amount of".',
    },
    // PART 3: Arrangement (Q13-17)
    {
      sectionTitle: 'Mark the letter A, B, C, or D to indicate the best arrangement of utterances or sentences (Questions 13–17)',
      question:
        'Question 13:\na. Nam: That sounds great! Should we meet at the school library at 3 p.m.?\nb. Linh: Hi Nam, have you started reviewing for the mock physics exam yet?\nc. Linh: Perfect! I will bring the formula summary sheets for both of us.',
      options: ['b - a - c', 'a - b - c', 'b - c - a', 'c - b - a'],
      correctIndex: 0,
      explanation: 'Linh mở lời hỏi thăm (b) → Nam đồng ý và đề xuất giờ gặp (a) → Linh chốt lại lịch hẹn (c).',
    },
    {
      question:
        'Question 14:\na. Minh: I try to use the Pomodoro technique—25 minutes of focus and 5 minutes of rest.\nb. Hoa: Really? Does it actually stop you from checking your phone?\nc. Hoa: You seem so calm before the national exam. How do you manage your study schedule?\nd. Minh: Yes, especially when I leave my phone in another room during each study block.\ne. Hoa: I will definitely give that method a try tonight!',
      options: ['c - a - b - d - e', 'c - b - a - d - e', 'a - c - b - e - d', 'b - a - c - d - e'],
      correctIndex: 0,
      explanation: 'Hoa hỏi bí quyết (c) → Minh chia sẻ Pomodoro (a) → Hoa hỏi tiếp về điện thoại (b) → Minh giải thích (d) → Hoa hào hứng thử (e).',
    },
    {
      question:
        'Question 15 (Email to a mentor):\nDear Ms. Lan,\na. Could we schedule a 20-minute meeting this Thursday afternoon to review my study plan?\nb. Thank you very much for your helpful feedback on my latest mock essay.\nc. I have already revised the conclusion and added two stronger real-world examples as you suggested.\nd. I look forward to hearing from you soon.\ne. However, I am still unsure how to organize my weekly schedule for all three entrance subjects.\nBest regards, Hoang',
      options: ['b - c - e - a - d', 'a - b - c - e - d', 'b - e - c - a - d', 'c - b - a - e - d'],
      correctIndex: 0,
      explanation: 'Cảm ơn (b) → Báo đã sửa bài (c) → Nêu khó khăn còn lại (e) → Đề nghị hẹn gặp (a) → Câu kết thư (d).',
    },
    {
      question:
        'Question 16 (Paragraph):\na. Finally, reviewing mistake notebooks every weekend prevents students from repeating careless errors.\nb. Effective exam preparation requires smart strategies rather than endless sleepless nights.\nc. First, setting specific daily targets keeps study sessions focused and measurable.\nd. Next, practicing under timed conditions builds speed and reduces anxiety in the actual exam room.\ne. By combining these habits consistently, high schoolers can boost their scores sustainably.',
      options: ['b - c - d - a - e', 'c - d - a - b - e', 'b - d - c - a - e', 'b - c - a - d - e'],
      correctIndex: 0,
      explanation: 'Câu chủ đề (b) → First (c) → Next (d) → Finally (a) → Câu kết luận (e).',
    },
    {
      question:
        'Question 17 (Paragraph):\na. Consequently, cities are investing heavily in electric buses and expanded metro lines.\nb. Rapid urbanization has brought economic opportunity, yet it has also intensified traffic congestion and air pollution.\nc. Together, these green transport upgrades promise cleaner air and shorter daily commutes.\nd. In addition to public transit, dedicated bicycle lanes are encouraging residents to choose zero-emission travel for short trips.\ne. Without cleaner mobility options, metropolitan areas risk severe public health challenges.',
      options: ['b - e - a - d - c', 'b - a - e - d - c', 'a - b - e - d - c', 'b - d - a - e - c'],
      correctIndex: 0,
      explanation: 'Thực trạng (b) → Hệ quả nếu không hành động (e) → Giải pháp giao thông công cộng (a) → Bổ sung làn xe đạp (d) → Kết quả chung (c).',
    },
    // PART 4: Cloze Passage (Q18-22)
    {
      sectionTitle: 'Read the following passage and mark the letter A, B, C, or D for each blank (Questions 18–22)',
      passage: ENG_CLOZE_PASSAGE,
      question: 'Question 18: Choose the best phrase for blank (18).',
      options: [
        'identifying specific knowledge gaps within seconds',
        'which identified specific knowledge gaps yesterday',
        'identified specific knowledge gaps within seconds',
        'to be identifying specific knowledge gaps',
      ],
      correctIndex: 0,
      explanation: 'Cụm phân từ hiện tại (V-ing) chỉ kết quả đi kèm hành động "analyze... in real time" ⇒ "identifying...".',
    },
    {
      question: 'Question 19: Choose the best main clause for blank (19).',
      options: [
        'the system immediately pinpoints where the reasoning went wrong',
        'pinpointing where the reasoning went wrong immediately',
        'which immediately pinpoints where the reasoning went wrong',
        'where the reasoning immediately went wrong',
      ],
      correctIndex: 0,
      explanation: 'Sau mệnh đề phụ "When a student solves...", cần một mệnh đề chính đầy đủ S + V ⇒ A.',
    },
    {
      question: 'Question 20: Choose the best opening phrase for blank (20).',
      options: [
        'By matching upcoming test dates with each student\'s energy peaks',
        'Matched upcoming test dates with each student\'s energy peaks',
        'Because upcoming test dates match',
        'Although matching upcoming test dates',
      ],
      correctIndex: 0,
      explanation: 'Cụm giới từ chỉ phương thức "By + V-ing..." phù hợp nghĩa và ngữ pháp với chủ ngữ "these tools".',
    },
    {
      question: 'Question 21: Choose the best relative clause for blank (21).',
      options: [
        'who copy automated solutions without attempting the exercises first',
        'whom copy automated solutions without attempting the exercises first',
        'which copy automated solutions without attempting the exercises first',
        'copy automated solutions without attempting the exercises first',
      ],
      correctIndex: 0,
      explanation: 'Mệnh đề quan hệ bổ nghĩa cho "Students" đóng vai trò chủ ngữ ⇒ dùng "who".',
    },
    {
      question: 'Question 22: Choose the best noun phrase subject for blank (22).',
      options: [
        'pairing intelligent digital tools with consistent self-practice',
        'pair intelligent digital tools with consistent self-practice',
        'paired intelligent digital tools with consistent self-practice',
        'that pair intelligent digital tools with consistent self-practice',
      ],
      correctIndex: 0,
      explanation: 'Cần danh động từ (Gerund phrase) làm chủ ngữ số ít đi với động từ "remains" ⇒ A.',
    },
    // PART 5: Reading Passage 1 (Q23-30)
    {
      sectionTitle: 'Read the following passage about Vertical Forests and mark A, B, C, or D (Questions 23–30)',
      passage: ENG_READ1_PASSAGE,
      question: 'Question 23: Which of the following is NOT mentioned as a benefit of vertical forests in paragraph 2?',
      options: [
        'Reducing summer air-conditioning electricity usage',
        'Absorbing carbon dioxide from the air',
        'Generating solar electricity for apartments',
        'Reducing traffic noise from streets below',
      ],
      correctIndex: 2,
      explanation: 'Đoạn 2 đề cập làm mát/giảm điều hòa, hấp thụ CO₂, lọc bụi và giảm tiếng ồn; KHÔNG đề cập tạo điện mặt trời.',
    },
    {
      question: 'Question 24: The word "striking" in paragraph 1 is OPPOSITE in meaning to:',
      options: ['impressive', 'unremarkable', 'remarkable', 'distinctive'],
      correctIndex: 1,
      explanation: '"striking" = nổi bật, ấn tượng; trái nghĩa là "unremarkable" (bình thường, không có gì nổi bật).',
    },
    {
      question: 'Question 25: The word "These" in paragraph 2 refers to:',
      options: ['botanists', 'glass windows', 'living facades', 'busy streets'],
      correctIndex: 2,
      explanation: 'Câu "These living facades do far more..." dùng "These" ngay trước "living facades" (chỉ các mặt tiền phủ cây xanh).',
    },
    {
      question: 'Question 26: The word "buffer" in paragraph 2 could best be replaced by:',
      options: ['amplify', 'soften', 'ignore', 'create'],
      correctIndex: 1,
      explanation: '"buffer traffic noise" = làm dịu/giảm bớt tiếng ồn giao thông ⇒ gần nghĩa nhất với "soften".',
    },
    {
      question: 'Question 27: Which of the following best paraphrases the sentence "Designing wind-resistant balconies... significantly raises construction costs compared with conventional skyscrapers"?',
      options: [
        'Vertical forests are cheaper to build than normal towers because plants grow naturally.',
        'Special structural and irrigation features make vertical forests much more expensive to construct than ordinary tall buildings.',
        'Conventional skyscrapers require more complex drainage than vertical forests.',
        'Wind-resistant balconies completely eliminate maintenance costs.',
      ],
      correctIndex: 1,
      explanation: 'Phương án B diễn đạt lại chính xác ý: các yêu cầu kết cấu và tưới tiêu đặc biệt làm chi phí xây dựng cao hơn đáng kể so với tòa nhà thông thường.',
    },
    {
      question: 'Question 28: According to paragraph 3, why are "flying gardeners" needed for vertical forests?',
      options: [
        'To build new balconies on upper floors',
        'To rappel down the building exteriors and safely prune branches',
        'To sell luxury apartments to wealthy buyers',
        'To install air-conditioning systems',
      ],
      correctIndex: 1,
      explanation: 'Đoạn 3 nêu rõ: "trained \'flying gardeners\' who rappel down building exteriors to prune branches safely."',
    },
    {
      question: 'Question 29: In which paragraph does the writer mention efforts to bring vertical greenery to public housing and universities?',
      options: ['Paragraph 1', 'Paragraph 2', 'Paragraph 3', 'Paragraph 4'],
      correctIndex: 3,
      explanation: 'Đoạn 4 đề cập các kiến trúc sư ở Singapore, Nam Kinh, Eindhoven đang áp dụng cho nhà ở xã hội và đại học.',
    },
    {
      question: 'Question 30: What is the author\'s overall tone toward the future of vertical forests in the final paragraph?',
      options: ['Completely dismissive', 'Cautiously optimistic', 'Deeply angry', 'Totally indifferent'],
      correctIndex: 1,
      explanation: 'Tác giả ghi nhận các hạn chế nhưng lạc quan có cơ sở ("If maintenance costs continue to fall, vertical greenery could shift...").',
    },
    // PART 6: Reading Passage 2 (Q31-40)
    {
      sectionTitle: 'Read the following passage about Deep Concentration and mark A, B, C, or D (Questions 31–40)',
      passage: ENG_READ2_PASSAGE,
      question: 'Question 31: Where in paragraph 1 does the following sentence best fit? "Instead of boosting productivity, rapid task-switching drains mental energy and weakens comprehension."',
      options: ['[I]', '[II]', '[III]', '[IV]'],
      correctIndex: 3,
      explanation: 'Câu ngay trước [IV] nói "brain-imaging studies tell a starkly different story", nên câu giải thích kết quả nghiên cứu đặt tại [IV] là mạch lạc nhất.',
    },
    {
      question: 'Question 32: The phrase "attention residue" in paragraph 2 refers to:',
      options: [
        'the leftover mental focus stuck on a previous distraction after returning to study',
        'the ability to finish math proofs 40 percent faster',
        'a permanent memory loss caused by reading textbooks',
        'the excitement of receiving good exam scores',
      ],
      correctIndex: 0,
      explanation: 'Đoạn 2 giải thích rõ: một phần lớn trí nhớ làm việc vẫn còn bận tâm tới cuộc trò chuyện chưa dứt tới 15 phút sau đó.',
    },
    {
      question: 'Question 33: According to paragraph 2, students who study beside active social media feeds:',
      options: [
        'complete assignments in half the usual time',
        'take nearly 40% longer and perform worse on recall tests a week later',
        'remember formulas more accurately than offline learners',
        'experience zero distraction once the phone is face down',
      ],
      correctIndex: 1,
      explanation: 'Thông tin trực tiếp trong đoạn 2: "take nearly 40 percent longer... score significantly lower on delayed recall tests the following week."',
    },
    {
      question: 'Question 34: The word "starkly" in paragraph 1 is CLOSEST in meaning to:',
      options: ['sharply', 'slightly', 'vaguely', 'quietly'],
      correctIndex: 0,
      explanation: '"starkly different" = khác biệt rõ rệt, sắc nét ⇒ đồng nghĩa với "sharply".',
    },
    {
      question: 'Question 35: The word "it" in paragraph 3 refers to:',
      options: ['a genetic trait', 'attention', 'a classroom experiment', 'mental stamina'],
      correctIndex: 1,
      explanation: '"attention is not a fixed genetic trait; it is a trainable cognitive skill" ⇒ "it" thay cho "attention".',
    },
    {
      question: 'Question 36: Which of the following best summarizes paragraph 3?',
      options: [
        'Only genetically gifted students can focus for 45 minutes.',
        'Passive page highlighting is superior to all other study habits.',
        'Concentration can be trained through offline focus intervals and active recall.',
        'Five-minute breaks should always be spent checking social media.',
      ],
      correctIndex: 2,
      explanation: 'Đoạn 3 khẳng định sự tập trung rèn luyện được bằng các phiên học không màn hình và phương pháp chủ động gợi nhớ (active recall).',
    },
    {
      question: 'Question 37: The word "passively" in paragraph 3 is OPPOSITE in meaning to:',
      options: ['actively', 'silently', 'slowly', 'carelessly'],
      correctIndex: 0,
      explanation: '"passively" (thụ động) trái nghĩa với "actively" (chủ động).',
    },
    {
      question: 'Question 38: Why does paragraph 4 recommend placing smartphones in another room during evening revision?',
      options: [
        'To save smartphone battery life overnight',
        'To eliminate the visual trigger that causes unconscious phone checking',
        'Because Wi-Fi signals interfere with paper textbooks',
        'To prevent families from talking to students',
      ],
      correctIndex: 1,
      explanation: 'Đoạn 4 nêu rõ: "removes the visual cue that triggers unconscious checking."',
    },
    {
      question: 'Question 39: Which of the following can be inferred from the passage?',
      options: [
        'Putting a phone face down right beside a notebook completely removes attention residue.',
        'Environmental design makes deep focus easier than relying on sheer willpower alone.',
        'High school students cannot improve their concentration after age fifteen.',
        'Multitasking improves long-term academic memory.',
      ],
      correctIndex: 1,
      explanation: 'Đoạn 4 cho thấy khi kết hợp môi trường không xao nhãng với mục tiêu rõ ràng, tập trung sâu không còn phụ thuộc vào sự gồng ép ý chí.',
    },
    {
      question: 'Question 40: Which of the following best serves as the title of the passage?',
      options: [
        'Why Smartphones Should Replace Paper Textbooks',
        'The Hidden Cost of Digital Distraction and How to Rebuild Deep Focus',
        'A History of Brain-Imaging Technology in Hospitals',
        'How Social Media Improves Delayed Recall Scores',
      ],
      correctIndex: 1,
      explanation: 'Toàn bài phân tích tác hại của xao nhãng số ("attention residue") và các phương pháp khoa học để rèn lại sự tập trung sâu.',
    },
  ],
};

export const THPTQG_BIOLOGY_EXAM: MockExamItem = {
  id: 'exam-sinh-2026',
  title: 'Đề thi thử THPT Quốc Gia 2025–2026 môn Sinh học (Chuẩn cấu trúc Bộ GD&ĐT)',
  subject: 'Sinh học',
  grade: 'Lớp 12',
  year: '2025–2026',
  examCode: 'Mã đề 0401',
  structureLabel: '18 Trắc nghiệm + 4 Đúng/Sai (16 ý) + 6 Trả lời ngắn',
  durationMinutes: 50,
  difficulty: 'Chuẩn THPTQG',
  scoringWeights: { mcqPoints: 0.25, shortAnswerPoints: 0.25 },
  showOnHome: true,
  order: 5,
  questions: [
    {
      sectionTitle: 'PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (18 câu — 4,5 điểm)',
      question: 'Trong quá trình tái bản DNA, enzyme nào có chức năng lắp ráp các nucleotide tự do theo nguyên tắc bổ sung để tổng hợp mạch mới?',
      options: ['RNA polymerase', 'DNA polymerase', 'Ligase', 'Restrictase'],
      correctIndex: 1,
      explanation: 'DNA polymerase trượt trên mạch khuôn 3\'→5\' để tổng hợp mạch mới theo chiều 5\'→3\'.',
    },
    {
      question: 'Loại phân tử nào làm khuôn trực tiếp cho quá trình dịch mã tổng hợp chuỗi polypeptide tại ribosome?',
      options: ['mRNA', 'tRNA', 'rRNA', 'DNA'],
      correctIndex: 0,
      explanation: 'mRNA (RNA thông tin) mang các bộ ba mã sao (codon) làm khuôn trực tiếp cho dịch mã.',
    },
    {
      question: 'Bộ ba nào sau đây trên mRNA là bộ ba mở đầu (mã hóa amino acid mở đầu)?',
      options: ['5\'UAA3\'', '5\'AUG3\'', '5\'UAG3\'', '5\'UGA3\''],
      correctIndex: 1,
      explanation: '5\'AUG3\' là bộ ba mở đầu; UAA, UAG, UGA là 3 bộ ba kết thúc.',
    },
    {
      question: 'Trong cấu trúc của Operon lac ở vi khuẩn E. coli, vùng vận hành (O — Operator) là nơi gắn kết của:',
      options: ['RNA polymerase', 'Protein ức chế', 'Ribosome', 'Đường lactose'],
      correctIndex: 1,
      explanation: 'Vùng vận hành O là trình tự nucleotide đặc biệt nơi protein ức chế liên kết để ngăn cản phiên mã khi không có lactose.',
    },
    {
      question: 'Đột biến điểm làm thay thế 1 cặp nucleotide nhưng KHÔNG làm thay đổi trình tự amino acid trong chuỗi polypeptide thuộc dạng:',
      options: ['Đột biến đồng nghĩa (im lặng)', 'Đột biến vô nghĩa', 'Đột biến dịch khung', 'Đột biến mất đoạn'],
      correctIndex: 0,
      explanation: 'Do tính thoái hóa của mã di truyền, nhiều bộ ba cùng mã hóa 1 amino acid nên thay thế 1 cặp nu có thể không đổi amino acid (đột biến đồng nghĩa).',
    },
    {
      question: 'Cơ thể có bộ nhiễm sắc thể 2n + 1 được gọi là:',
      options: ['Thể một', 'Thể ba', 'Thể tam bội', 'Thể tứ bội'],
      correctIndex: 1,
      explanation: 'Thể lệch bội thêm 1 NST ở một cặp (2n + 1) gọi là thể ba.',
    },
    {
      question: 'Ở người, hội chứng Down là kết quả của đột biến số lượng nhiễm sắc thể nào?',
      options: ['Thể ba ở cặp NST số 21', 'Thể một ở cặp NST giới tính X', 'Thể ba ở cặp NST số 18', 'Mất đoạn NST số 5'],
      correctIndex: 0,
      explanation: 'Hội chứng Down có 3 NST ở cặp số 21 (2n + 1 = 47).',
    },
    {
      question: 'Theo Mendel, phép lai Aa × Aa (trội hoàn toàn) cho tỉ lệ kiểu hình ở đời con F₁ là:',
      options: ['1 : 1', '3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1'],
      correctIndex: 1,
      explanation: 'Aa × Aa → 1AA : 2Aa : 1aa ⇒ 3 trội : 1 lặn.',
    },
    {
      question: 'Phép lai phân tích cơ thể dị hợp 2 cặp gen phân li độc lập (AaBb × aabb) cho tỉ lệ kiểu hình ở đời con là:',
      options: ['1 : 1 : 1 : 1', '9 : 3 : 3 : 1', '3 : 1', '9 : 7'],
      correctIndex: 0,
      explanation: 'AaBb tạo 4 loại giao tử bằng nhau (AB, Ab, aB, ab) ⇒ lai phân tích cho tỉ lệ 1 : 1 : 1 : 1.',
    },
    {
      question: 'Cơ sở tế bào học của hiện tượng hoán vị gen là sự trao đổi chéo giữa hai chromatid khác nguồn trong cặp NST tương đồng ở:',
      options: ['Kỳ đầu của giảm phân I', 'Kỳ giữa của nguyên phân', 'Kỳ sau của giảm phân II', 'Kỳ cuối của giảm phân I'],
      correctIndex: 0,
      explanation: 'Trao đổi chéo xảy ra ở kỳ đầu giảm phân I (khi các NST kép tương đồng tiếp hợp).',
    },
    {
      question: 'Hiện tượng di truyền theo dòng mẹ (kết quả phép lai thuận nghịch khác nhau, đời con luôn giống mẹ) đặc trưng cho:',
      options: ['Gen nằm trên NST thường', 'Gen nằm trong tế bào chất (ti thể, lục lạp)', 'Gen nằm trên NST Y', 'Tương tác bổ sung'],
      correctIndex: 1,
      explanation: 'Hợp tử nhận hầu hết tế bào chất từ trứng của mẹ nên tính trạng do gen ti thể/lục lạp quy định di truyền theo dòng mẹ.',
    },
    {
      question: 'Một quần thể ngẫu phối đạt trạng thái cân bằng di truyền Hardy–Weinberg khi có thành phần kiểu gen:',
      options: ['0,5 AA : 0,5 aa', '0,36 AA : 0,48 Aa : 0,16 aa', '0,4 AA : 0,2 Aa : 0,4 aa', '0,25 AA : 0,25 Aa : 0,50 aa'],
      correctIndex: 1,
      explanation: 'Kiểm tra p² + 2pq + q² = 1: với p = 0,6 và q = 0,4 ⇒ 0,36 AA : 0,48 Aa : 0,16 aa thỏa mãn cân bằng.',
    },
    {
      question: 'Theo thuyết tiến hóa hiện đại, nhân tố nào vừa làm thay đổi tần số alen theo một hướng xác định vừa quy định chiều hướng tiến hóa?',
      options: ['Đột biến', 'Chọn lọc tự nhiên', 'Phiêu bạt di truyền', 'Giao phối không ngẫu nhiên'],
      correctIndex: 1,
      explanation: 'Chọn lọc tự nhiên là nhân tố tiến hóa có hướng duy nhất quy định chiều hướng thích nghi.',
    },
    {
      question: 'Cánh chim và tay người có cấu tạo xương tương tự nhau do bắt nguồn từ cùng một cơ quan ở loài tổ tiên chung. Đây là ví dụ về:',
      options: ['Cơ quan tương đồng', 'Cơ quan tương tự', 'Cơ quan thoái hóa', 'Bằng chứng sinh học phân tử'],
      correctIndex: 0,
      explanation: 'Cùng nguồn gốc phôi sinh nhưng thực hiện chức năng khác nhau là cơ quan tương đồng.',
    },
    {
      question: 'Mối quan hệ giữa vi khuẩn cố định đạm (Rhizobium) và rễ cây họ Đậu là mối quan hệ:',
      options: ['Ký sinh', 'Cộng sinh', 'Cạnh tranh', 'Ức chế – cảm nhiễm'],
      correctIndex: 1,
      explanation: 'Cả hai loài đều có lợi và gắn bó chặt chẽ (cây cung cấp chất hữu cơ, vi khuẩn cung cấp đạm) ⇒ Cộng sinh.',
    },
    {
      question: 'Trong hệ sinh thái, sinh vật sản xuất chủ yếu trên cạn là:',
      options: ['Động vật ăn cỏ', 'Thực vật quang hợp', 'Vi khuẩn phân giải', 'Nấm hoại sinh'],
      correctIndex: 1,
      explanation: 'Thực vật chuyển hóa quang năng thành hóa năng tạo chất hữu cơ đầu tiên cho lưới thức ăn.',
    },
    {
      question: 'Trong chuỗi thức ăn: Cỏ → Châu chấu → Ếch → Rắn → Đại bàng, loài Rắn thuộc bậc dinh dưỡng cấp mấy?',
      options: ['Cấp 2', 'Cấp 3', 'Cấp 4', 'Cấp 5'],
      correctIndex: 2,
      explanation: 'Bậc 1: Cỏ; Bậc 2: Châu chấu; Bậc 3: Ếch; Bậc 4: Rắn.',
    },
    {
      question: 'Hiệu suất sinh thái trung bình khi chuyển năng lượng từ một bậc dinh dưỡng sang bậc dinh dưỡng liền kề cao hơn thường vào khoảng:',
      options: ['1%', '10%', '50%', '90%'],
      correctIndex: 1,
      explanation: 'Khoảng 90% năng lượng bị thất thoát qua hô hấp, tỏa nhiệt, chất thải; chỉ khoảng 10% truyền lên bậc kế tiếp.',
    },
  ],
  trueFalseQuestions: [
    {
      prompt:
        'Câu 1. Xét cơ chế điều hòa biểu hiện gen của Operon lac ở vi khuẩn E. coli (gồm gen điều hòa lacI và cụm gen cấu trúc lacZ, lacY, lacA).',
      statements: [
        {
          label: 'a',
          text: 'Khi môi trường KHÔNG có lactose, protein ức chế bám vào vùng vận hành O làm ngừng phiên mã các gen cấu trúc.',
          isTrue: true,
          explanation: 'Không có lactose, protein ức chế ở trạng thái hoạt động bám vào O ngăn RNA polymerase trượt qua ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Khi môi trường CÓ lactose, một dẫn xuất của lactose (allolactose) gắn vào protein ức chế làm biến đổi cấu hình không gian của nó.',
          isTrue: true,
          explanation: 'Allolactose làm bất hoạt protein ức chế khiến nó tách khỏi vùng O ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Các gen lacZ, lacY, lacA có chung vùng khởi động P nên có số lần phiên mã bằng nhau.',
          isTrue: true,
          explanation: 'Chúng nằm trong cùng một operon nên phiên mã đồng thời thành 1 phân tử mRNA chung ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Gen điều hòa lacI chỉ phiên mã khi môi trường có mặt lactose.',
          isTrue: false,
          explanation: 'Gen lacI không thuộc operon và luôn phiên mã liên tục dù môi trường có hay không có lactose ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 2. Ở một loài thực vật, xét 2 cặp gen nằm trên cùng 1 cặp NST tương đồng: A quy định thân cao trội hoàn toàn so với a (thân thấp); B quy định hoa đỏ trội hoàn toàn so với b (hoa trắng). Thực hiện phép lai phân tích cơ thể dị hợp tử đều (AB/ab × ab/ab), thu được đời con gồm 400 cây cao-đỏ, 400 cây thấp-trắng, 100 cây cao-trắng và 100 cây thấp-đỏ.',
      statements: [
        {
          label: 'a',
          text: 'Tổng số cá thể thu được ở đời con là 1000 cây.',
          isTrue: true,
          explanation: '400 + 400 + 100 + 100 = 1000 cây ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Hai kiểu hình cao-trắng và thấp-đỏ được tạo ra từ các giao tử hoán vị.',
          isTrue: true,
          explanation: 'Cơ thể dị hợp đều AB/ab tạo giao tử liên kết AB, ab (tỉ lệ lớn) và giao tử hoán vị Ab, aB (tỉ lệ nhỏ) ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Tần số hoán vị gen (f) giữa hai gen A và B là 20%.',
          isTrue: true,
          explanation: 'f = (100 + 100) / 1000 = 200 / 1000 = 20% ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Khoảng cách giữa hai lôcut gen A và B trên bản đồ di truyền là 40 cM.',
          isTrue: false,
          explanation: '1% hoán vị tương ứng 1 cM ⇒ f = 20% thì khoảng cách là 20 cM (không phải 40 cM) ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 3. Theo dõi một phả hệ về bệnh bạch tạng ở người: Cặp vợ chồng (1) và (2) đều có kiểu hình bình thường nhưng sinh ra người con gái (3) bị bệnh bạch tạng và người con trai (4) có kiểu hình bình thường.',
      statements: [
        {
          label: 'a',
          text: 'Bệnh bạch tạng trong phả hệ do alen lặn nằm trên nhiễm sắc thể thường quy định.',
          isTrue: true,
          explanation: 'Bố mẹ bình thường sinh con bệnh ⇒ gen lặn; con gái bị bệnh nhưng bố bình thường ⇒ nằm trên NST thường ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Cả người bố (1) và người mẹ (2) đều có kiểu gen dị hợp tử Aa.',
          isTrue: true,
          explanation: 'Để sinh con gái aa, cả bố và mẹ bình thường đều phải mang alen a ⇒ đều có kiểu gen Aa ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Xác suất để người con trai (4) mang kiểu gen dị hợp tử Aa là 2/3.',
          isTrue: true,
          explanation: 'Aa × Aa sinh con bình thường gồm (1/3 AA : 2/3 Aa) ⇒ xác suất Aa là 2/3 ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Nếu cặp vợ chồng (1) và (2) sinh thêm người con thứ ba, xác suất đứa trẻ đó bị bệnh là 50%.',
          isTrue: false,
          explanation: 'Aa × Aa cho xác suất sinh con aa là 1/4 = 25% (không phải 50%) ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 4. Xét một lưới thức ăn đơn giản trên đồng cỏ: Cỏ là thức ăn của Thỏ và Chuột; Cáo ăn Thỏ và Chuột; Rắn ăn Chuột; Đại bàng ăn Thỏ, Cáo và Rắn.',
      statements: [
        {
          label: 'a',
          text: 'Cỏ là sinh vật sản xuất và mở đầu cho mọi chuỗi thức ăn trong lưới trên.',
          isTrue: true,
          explanation: 'Mọi chuỗi thức ăn đều bắt đầu từ Cỏ ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Đại bàng chỉ tham gia vào đúng 1 bậc dinh dưỡng duy nhất.',
          isTrue: false,
          explanation: 'Cỏ→Thỏ→Đại bàng (bậc 3), nhưng Cỏ→Thỏ→Cáo→Đại bàng (bậc 4) ⇒ Đại bàng thuộc cả bậc 3 và bậc 4 ⇒ Sai.',
        },
        {
          label: 'c',
          text: 'Chuỗi thức ăn dài nhất trong lưới thức ăn này gồm 4 mắt xích.',
          isTrue: true,
          explanation: 'Các chuỗi dài nhất (4 mắt xích): Cỏ→Thỏ→Cáo→Đại bàng; Cỏ→Chuột→Cáo→Đại bàng; Cỏ→Chuột→Rắn→Đại bàng ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Nếu số lượng Cáo giảm mạnh do săn bắt, số lượng Thỏ và Chuột có xu hướng tăng lên trong ngắn hạn.',
          isTrue: true,
          explanation: 'Giảm vật ăn thịt (Cáo) làm giảm áp lực tiêu thụ lên con mồi (Thỏ, Chuột) trong ngắn hạn ⇒ Đúng.',
        },
      ],
    },
  ],
  shortAnswerQuestions: [
    {
      question:
        'Câu 1. Một đoạn gen có chiều dài 5100 Å (biết 1 cặp nu dài 3,4 Å). Tổng số nucleotide của đoạn gen này là bao nhiêu?',
      correctAnswer: '3000',
      acceptedAnswers: ['3000'],
      unit: 'nucleotide',
      explanation: 'N = (2 × L) / 3,4 = (2 × 5100) / 3,4 = 3000 nucleotide.',
    },
    {
      question:
        'Câu 2. Một phân tử DNA nhân đôi liên tiếp 4 lần trong môi trường chứa các nucleotide tự do. Tổng số phân tử DNA con được tạo ra sau 4 lần nhân đôi là bao nhiêu?',
      correctAnswer: '16',
      acceptedAnswers: ['16'],
      unit: 'phân tử',
      explanation: 'Số phân tử DNA con = 2^k = 2⁴ = 16.',
    },
    {
      question:
        'Câu 3. Xét phép lai AaBbDd × AaBbdd (các gen phân li độc lập, trội hoàn toàn). Số loại kiểu hình tối đa thu được ở đời con là bao nhiêu?',
      correctAnswer: '8',
      acceptedAnswers: ['8'],
      unit: 'kiểu hình',
      explanation: 'Aa×Aa cho 2 KH; Bb×Bb cho 2 KH; Dd×dd cho 2 KH ⇒ Tổng = 2 × 2 × 2 = 8 loại kiểu hình.',
    },
    {
      question:
        'Câu 4. Một quần thể ngẫu phối đang cân bằng di truyền có tỉ lệ kiểu hình lặn (aa) là 9%. Tần số alen trội A trong quần thể bằng bao nhiêu (nhập số thập phân)?',
      correctAnswer: '0.7',
      acceptedAnswers: ['0.7', '0,7'],
      unit: '',
      explanation: 'q² = 0,09 ⇒ q(a) = √0,09 = 0,3 ⇒ p(A) = 1 - 0,3 = 0,7.',
    },
    {
      question:
        'Câu 5. Trong lưới thức ăn ở Câu 4 Phần II (Cỏ → Thỏ/Chuột; Cáo ăn Thỏ, Chuột; Rắn ăn Chuột; Đại bàng ăn Thỏ, Cáo, Rắn), có tổng cộng bao nhiêu chuỗi thức ăn kết thúc bằng Đại bàng?',
      correctAnswer: '4',
      acceptedAnswers: ['4'],
      unit: 'chuỗi',
      explanation: '4 chuỗi: (1) Cỏ→Thỏ→Đại bàng; (2) Cỏ→Thỏ→Cáo→Đại bàng; (3) Cỏ→Chuột→Cáo→Đại bàng; (4) Cỏ→Chuột→Rắn→Đại bàng.',
    },
    {
      question:
        'Câu 6. Một loài thực vật có bộ nhiễm sắc thể lưỡng bội 2n = 24. Số lượng nhiễm sắc thể trong tế bào sinh dưỡng của thể tam bội (3n) thuộc loài này là bao nhiêu?',
      correctAnswer: '36',
      acceptedAnswers: ['36'],
      unit: 'NST',
      explanation: 'n = 12 ⇒ Thể tam bội 3n = 3 × 12 = 36 NST.',
    },
  ],
};
