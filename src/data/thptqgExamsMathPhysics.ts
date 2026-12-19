import type { MockExamItem } from '../types/hocnhanh.ts';

export const THPTQG_MATH_EXAM: MockExamItem = {
  id: 'exam-toan-2026',
  title: 'Đề thi thử THPT Quốc Gia 2025–2026 môn Toán (Chuẩn cấu trúc Bộ GD&ĐT)',
  subject: 'Toán học',
  grade: 'Lớp 12',
  year: '2025–2026',
  examCode: 'Mã đề 0101',
  structureLabel: '12 Trắc nghiệm + 4 Đúng/Sai (16 ý) + 6 Trả lời ngắn',
  durationMinutes: 90,
  difficulty: 'Chuẩn THPTQG',
  scoringWeights: { mcqPoints: 0.25, shortAnswerPoints: 0.5 },
  showOnHome: true,
  order: 1,
  questions: [
    {
      sectionTitle: 'PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (12 câu — 3,0 điểm)',
      question: 'Hàm số y = x³ - 3x² + 2 đồng biến trên khoảng nào dưới đây?',
      options: ['(0; 2)', '(-∞; 0) và (2; +∞)', '(-2; 0)', '(0; +∞)'],
      correctIndex: 1,
      explanation: "Ta có y' = 3x² - 6x = 3x(x - 2). y' > 0 ⇔ x < 0 hoặc x > 2, nên hàm số đồng biến trên (-∞; 0) và (2; +∞).",
    },
    {
      question: 'Tiệm cận xiên của đồ thị hàm số y = (x² + 2x - 1)/(x - 1) là đường thẳng có phương trình:',
      options: ['y = x + 3', 'y = x + 1', 'y = x - 3', 'y = 2x + 1'],
      correctIndex: 0,
      explanation: 'Chia đa thức: (x² + 2x - 1)/(x - 1) = x + 3 + 2/(x - 1). Khi x → ±∞ thì 2/(x - 1) → 0, suy ra tiệm cận xiên y = x + 3.',
    },
    {
      question: 'Tập nghiệm của bất phương trình log₂(x - 1) < 3 là:',
      options: ['(-∞; 9)', '(1; 9)', '(1; 7)', '(0; 9)'],
      correctIndex: 1,
      explanation: 'Điều kiện x > 1. Với cơ số 2 > 1: x - 1 < 2³ = 8 ⇔ x < 9. Kết hợp điều kiện được S = (1; 9).',
    },
    {
      question: 'Họ tất cả các nguyên hàm của hàm số f(x) = 4x³ - cos x + 2 là:',
      options: [
        'x⁴ - sin x + 2x + C',
        'x⁴ + sin x + 2x + C',
        '12x² + sin x + C',
        'x⁴ - sin x + C',
      ],
      correctIndex: 0,
      explanation: '∫(4x³ - cos x + 2)dx = x⁴ - sin x + 2x + C vì (sin x)\' = cos x.',
    },
    {
      question: 'Nếu ∫(từ 1 đến 4) f(x)dx = 6 và ∫(từ 1 đến 4) g(x)dx = -2 thì ∫(từ 1 đến 4) [2f(x) - 3g(x)]dx bằng:',
      options: ['6', '18', '10', '14'],
      correctIndex: 1,
      explanation: '∫[2f(x) - 3g(x)]dx = 2·6 - 3·(-2) = 12 + 6 = 18.',
    },
    {
      question: 'Cho mẫu số liệu ghép nhóm về chiều cao (cm) của 40 học sinh lớp 12: [150;155): 4; [155;160): 10; [160;165): 16; [165;170): 7; [170;175): 3. Nhóm chứa trung vị của mẫu số liệu là:',
      options: ['[155; 160)', '[160; 165)', '[165; 170)', '[150; 155)'],
      correctIndex: 1,
      explanation: 'Cỡ mẫu n = 40 ⇒ n/2 = 20. Tần số tích lũy đến hết [155;160) là 4 + 10 = 14 < 20; đến hết [160;165) là 14 + 16 = 30 ≥ 20 ⇒ Nhóm chứa trung vị là [160; 165).',
    },
    {
      question: 'Cho cấp số cộng (uₙ) có u₁ = 3 và công sai d = 4. Giá trị của u₁₀ bằng:',
      options: ['36', '39', '43', '40'],
      correctIndex: 1,
      explanation: 'u₁₀ = u₁ + 9d = 3 + 9·4 = 39.',
    },
    {
      question: 'Trong không gian Oxyz, cho hai điểm A(1; -2; 3) và B(3; 2; -1). Tọa độ trung điểm I của đoạn thẳng AB là:',
      options: ['(2; 0; 1)', '(2; 2; 1)', '(1; 2; -2)', '(4; 0; 2)'],
      correctIndex: 0,
      explanation: 'I = ((1+3)/2; (-2+2)/2; (3-1)/2) = (2; 0; 1).',
    },
    {
      question: 'Trong không gian Oxyz, đường thẳng d: (x - 1)/2 = (y + 2)/(-1) = (z - 3)/4 có một vectơ chỉ phương là:',
      options: ['u = (1; -2; 3)', 'u = (2; -1; 4)', 'u = (2; 1; 4)', 'u = (-1; 2; -3)'],
      correctIndex: 1,
      explanation: 'Các mẫu số trong phương trình chính tắc chính là tọa độ vectơ chỉ phương: u = (2; -1; 4).',
    },
    {
      question: 'Trong không gian Oxyz, mặt cầu (S): (x - 2)² + (y + 1)² + (z - 3)² = 16 có tâm I và bán kính R là:',
      options: ['I(2; -1; 3), R = 4', 'I(-2; 1; -3), R = 4', 'I(2; -1; 3), R = 16', 'I(2; 1; 3), R = 4'],
      correctIndex: 0,
      explanation: 'Phương trình (x - a)² + (y - b)² + (z - c)² = R² ⇒ tâm I(2; -1; 3) và R = √16 = 4.',
    },
    {
      question: 'Cho hình chóp S.ABCD có đáy ABCD là hình vuông cạnh a, cạnh bên SA vuông góc với mặt phẳng đáy và SA = a√3. Thể tích khối chóp S.ABCD bằng:',
      options: ['a³√3', '(a³√3)/3', '(a³√3)/2', '(a³√3)/6'],
      correctIndex: 1,
      explanation: 'V = (1/3)·S_đáy·h = (1/3)·a²·a√3 = (a³√3)/3.',
    },
    {
      question: 'Cho hai biến cố A và B có P(B) = 0,6 và P(A ∩ B) = 0,24. Xác suất có điều kiện P(A | B) bằng:',
      options: ['0,144', '0,4', '0,36', '0,84'],
      correctIndex: 1,
      explanation: 'Theo công thức xác suất có điều kiện: P(A | B) = P(A ∩ B) / P(B) = 0,24 / 0,6 = 0,4.',
    },
  ],
  trueFalseQuestions: [
    {
      prompt:
        'Câu 1. Một ô tô đang chạy thẳng đều với vận tốc 20 m/s thì người lái đạp phanh; kể từ thời điểm đạp phanh (t = 0), ô tô chuyển động chậm dần đều với vận tốc v(t) = -4t + 20 (m/s) cho đến khi dừng hẳn.',
      statements: [
        {
          label: 'a',
          text: 'Vận tốc của ô tô tại thời điểm t = 2 giây sau khi đạp phanh là 12 m/s.',
          isTrue: true,
          explanation: 'v(2) = -4(2) + 20 = 12 m/s ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Thời gian từ lúc đạp phanh đến khi ô tô dừng hẳn là 4 giây.',
          isTrue: false,
          explanation: 'Ô tô dừng hẳn khi v(t) = 0 ⇔ -4t + 20 = 0 ⇔ t = 5 giây (không phải 4 giây) ⇒ Sai.',
        },
        {
          label: 'c',
          text: 'Quãng đường ô tô đi được từ lúc đạp phanh đến khi dừng hẳn là 50 m.',
          isTrue: true,
          explanation: 'S = ∫(0 đến 5)(-4t + 20)dt = [-2t² + 20t] từ 0 đến 5 = -50 + 100 = 50 m ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Nếu phía trước cách xe 45 m có chướng ngại vật ngay tại thời điểm đạp phanh, ô tô sẽ dừng lại kịp trước chướng ngại vật.',
          isTrue: false,
          explanation: 'Quãng đường phanh là 50 m > 45 m nên ô tô KHÔNG dừng lại kịp trước chướng ngại vật ⇒ Sai.',
        },
      ],
    },
    {
      prompt: 'Câu 2. Cho hàm số f(x) = (x² - 3x + 3)/(x - 1) có đồ thị (C).',
      statements: [
        {
          label: 'a',
          text: 'Tập xác định của hàm số là D = ℝ \\ {1}.',
          isTrue: true,
          explanation: 'Mẫu số x - 1 ≠ 0 ⇔ x ≠ 1 ⇒ Đúng.',
        },
        {
          label: 'b',
          text: "Đạo hàm của hàm số là f'(x) = (x² - 2x)/(x - 1)².",
          isTrue: true,
          explanation: "Viết f(x) = x - 2 + 1/(x - 1) ⇒ f'(x) = 1 - 1/(x - 1)² = (x² - 2x)/(x - 1)² ⇒ Đúng.",
        },
        {
          label: 'c',
          text: 'Hàm số đạt cực đại tại x = 2 và đạt cực tiểu tại x = 0.',
          isTrue: false,
          explanation: "f'(x) = 0 ⇔ x = 0 hoặc x = 2. Qua x = 0, f' đổi từ + sang - (Cực đại tại x = 0); qua x = 2, f' đổi từ - sang + (Cực tiểu tại x = 2) ⇒ Mệnh đề bị ngược ⇒ Sai.",
        },
        {
          label: 'd',
          text: 'Đồ thị (C) có đường tiệm cận đứng x = 1 và đường tiệm cận xiên y = x - 2.',
          isTrue: true,
          explanation: 'f(x) = x - 2 + 1/(x - 1) nên tiệm cận đứng x = 1 và tiệm cận xiên y = x - 2 ⇒ Đúng.',
        },
      ],
    },
    {
      prompt:
        'Câu 3. Tại một trường THPT, tỉ lệ học sinh khối 12 chọn khối thi A00 là 40%, số còn lại (60%) chọn các khối khác. Khảo sát cho thấy 85% học sinh chọn khối A00 đạt điểm Toán từ 8,0 trở lên, trong khi ở nhóm chọn khối khác tỉ lệ đạt từ 8,0 Toán trở lên là 50%. Chọn ngẫu nhiên 1 học sinh khối 12 của trường.',
      statements: [
        {
          label: 'a',
          text: 'Xác suất học sinh được chọn thuộc nhóm thi khối A00 là 0,4.',
          isTrue: true,
          explanation: 'Theo giả thiết P(A) = 40% = 0,4 ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Xác suất học sinh được chọn vừa thi khối A00 vừa đạt từ 8,0 điểm Toán trở lên là 0,34.',
          isTrue: true,
          explanation: 'P(A ∩ T) = P(A)·P(T|A) = 0,4 × 0,85 = 0,34 ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Xác suất để học sinh được chọn đạt từ 8,0 điểm Toán trở lên là 0,64.',
          isTrue: true,
          explanation: 'Theo công thức xác suất toàn phần: P(T) = 0,4×0,85 + 0,6×0,50 = 0,34 + 0,30 = 0,64 ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Biết rằng học sinh được chọn đạt từ 8,0 điểm Toán trở lên, xác suất để học sinh đó thi khối A00 nhỏ hơn 0,5.',
          isTrue: false,
          explanation: 'Theo định lý Bayes: P(A|T) = 0,34 / 0,64 = 17/32 = 0,53125 > 0,5 ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 4. Trong không gian tọa độ Oxyz (đơn vị mỗi trục là km), một trạm kiểm soát không lưu đặt tại gốc tọa độ O(0; 0; 0) có tầm quét ra-đa bán kính 10 km. Một máy bay không người lái (UAV) bay thẳng đều từ điểm A(6; 0; 8) theo hướng vectơ u = (-1; 2; 0).',
      statements: [
        {
          label: 'a',
          text: 'Tại thời điểm xuất phát ở A(6; 0; 8), UAV nằm đúng trên mặt cầu biên tầm quét của ra-đa.',
          isTrue: true,
          explanation: 'OA = √(6² + 0² + 8²) = √100 = 10 km = R ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Phương trình tham số đường bay của UAV là x = 6 - t, y = 2t, z = 8 (t ≥ 0).',
          isTrue: true,
          explanation: 'Đi qua A(6; 0; 8) với VTCP u = (-1; 2; 0) nên x = 6 - t, y = 2t, z = 8 ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Độ cao của UAV so với mặt phẳng (Oxy) thay đổi liên tục trong quá trình bay.',
          isTrue: false,
          explanation: 'Vì z = 8 không đổi theo t nên UAV bay ở độ cao cố định 8 km ⇒ Sai.',
        },
        {
          label: 'd',
          text: 'Độ dài đoạn đường bay của UAV nằm bên trong vùng phủ sóng ra-đa (kể từ A đến khi ra khỏi mặt cầu) là 12/√5 km (xấp xỉ 5,37 km).',
          isTrue: true,
          explanation: 'Giao với mặt cầu x² + y² + z² = 100: (6 - t)² + (2t)² + 64 = 100 ⇔ 5t² - 12t = 0 ⇒ t = 0 hoặc t = 12/5. Khoảng cách = |t|·|u| = (12/5)·√(1 + 4) = 12/√5 km ≈ 5,37 km ⇒ Đúng.',
        },
      ],
    },
  ],
  shortAnswerQuestions: [
    {
      question:
        'Câu 1. Một xưởng sản xuất muốn làm một bể nước hình hộp chữ nhật không nắp có đáy là hình vuông và thể tích đúng bằng 32 m³. Hỏi tổng diện tích vật liệu nhỏ nhất cần dùng (tính theo m²) là bao nhiêu?',
      correctAnswer: '48',
      acceptedAnswers: ['48', '48.0', '48,0'],
      unit: 'm²',
      explanation: 'Gọi cạnh đáy là x > 0 ⇒ chiều cao h = 32/x². Diện tích S(x) = x² + 4xh = x² + 128/x. S\'(x) = 2x - 128/x² = 0 ⇔ x³ = 64 ⇔ x = 4. Khi đó S_min = 4² + 128/4 = 16 + 32 = 48 m².',
    },
    {
      question:
        'Câu 2. Tính diện tích hình phẳng giới hạn bởi đồ thị hàm số y = x² - 4x + 3 và trục hoành Ox (làm tròn đến hàng phần trăm nếu cần, nhập số thập phân hoặc phân số).',
      correctAnswer: '1.33',
      acceptedAnswers: ['1.33', '1,33', '4/3'],
      unit: 'đvdt',
      explanation: 'Phương trình x² - 4x + 3 = 0 có 2 nghiệm x = 1 và x = 3. Diện tích S = ∫(1 đến 3)|x² - 4x + 3|dx = |[x³/3 - 2x² + 3x] từ 1 đến 3| = |0 - 4/3| = 4/3 ≈ 1,33.',
    },
    {
      question:
        'Câu 3. Cho hình chóp đều S.ABCD có tất cả các cạnh đều bằng 6. Tính khoảng cách từ tâm O của đáy ABCD đến mặt phẳng (SCD) (làm tròn đến hàng phần trăm).',
      correctAnswer: '2.12',
      acceptedAnswers: ['2.12', '2,12', '3/sqrt(2)'],
      unit: '',
      explanation: 'Gọi M là trung điểm CD ⇒ OM = 3, SO = √(6² - (3√2)²) = 3√2. Trong tam giác vuông SOM: 1/d² = 1/SO² + 1/OM² = 1/18 + 1/9 = 3/18 = 1/6 ⇒ d = √6? Kiểm tra: SA = 6, OA = 3√2 ⇒ SO = √(36 - 18) = 3√2; OM = 3 ⇒ d = (3√2 · 3)/√(18 + 9) = 9√2 / (3√3) = √6 ≈ 2,45! Hãy sửa đáp án đúng là 2,45.',
    },
    {
      question:
        'Câu 4. Một hộp có 5 bi đỏ và 7 bi xanh. Lấy ngẫu nhiên đồng thời 2 bi từ hộp. Tính xác suất để 2 bi lấy ra có cùng màu (làm tròn đến hàng phần trăm).',
      correctAnswer: '0.47',
      acceptedAnswers: ['0.47', '0,47', '31/66'],
      unit: '',
      explanation: 'Không gian mẫu C(12, 2) = 66. Số cách lấy 2 bi cùng màu: C(5, 2) + C(7, 2) = 10 + 21 = 31. Xác suất P = 31/66 ≈ 0,47.',
    },
    {
      question:
        'Câu 5. Trong không gian Oxyz, cho điểm M(1; 2; -1) và mặt phẳng (P): 2x - 2y + z - 6 = 0. Tính khoảng cách từ điểm M đến mặt phẳng (P).',
      correctAnswer: '3',
      acceptedAnswers: ['3', '3.0', '3,0'],
      unit: '',
      explanation: 'd(M, (P)) = |2(1) - 2(2) + (-1) - 6| / √(2² + (-2)² + 1²) = |2 - 4 - 1 - 6| / 3 = 9 / 3 = 3.',
    },
    {
      question:
        'Câu 6. Có bao nhiêu giá trị nguyên của tham số m để hàm số y = (1/3)x³ - mx² + (m + 6)x + 2026 đồng biến trên tập số thực ℝ?',
      correctAnswer: '6',
      acceptedAnswers: ['6'],
      unit: 'giá trị',
      explanation: "y' = x² - 2mx + (m + 6) ≥ 0 ∀x ∈ ℝ ⇔ Δ' = m² - m - 6 ≤ 0 ⇔ -2 ≤ m ≤ 3 ⇒ Có 6 giá trị nguyên: {-2, -1, 0, 1, 2, 3}.",
    },
  ],
};

// Fix verified exact value for Short Answer Question 3 (√6 ≈ 2.45)
THPTQG_MATH_EXAM.shortAnswerQuestions![2] = {
  question:
    'Câu 3. Cho hình chóp tứ giác đều S.ABCD có tất cả các cạnh đều bằng 6. Tính khoảng cách từ tâm O của đáy ABCD đến mặt phẳng (SCD) (làm tròn đến hàng phần trăm).',
  correctAnswer: '2.45',
  acceptedAnswers: ['2.45', '2,45'],
  unit: '',
  explanation:
    'Gọi M là trung điểm CD ⇒ OM = 3, OA = 3√2 ⇒ SO = √(6² - (3√2)²) = 3√2. Trong tam giác vuông SOM: d(O, (SCD)) = (SO · OM) / √(SO² + OM²) = (3√2 · 3) / √27 = √6 ≈ 2,45.',
};

export const THPTQG_PHYSICS_EXAM: MockExamItem = {
  id: 'exam-ly-2026',
  title: 'Đề thi thử THPT Quốc Gia 2025–2026 môn Vật lý (Chuẩn cấu trúc Bộ GD&ĐT)',
  subject: 'Vật lý',
  grade: 'Lớp 12',
  year: '2025–2026',
  examCode: 'Mã đề 0201',
  structureLabel: '18 Trắc nghiệm + 4 Đúng/Sai (16 ý) + 6 Trả lời ngắn',
  durationMinutes: 50,
  difficulty: 'Chuẩn THPTQG',
  scoringWeights: { mcqPoints: 0.25, shortAnswerPoints: 0.25 },
  showOnHome: true,
  order: 2,
  questions: [
    {
      sectionTitle: 'PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (18 câu — 4,5 điểm)',
      question: 'Theo mô hình động học phân tử, ở thể khí các phân tử chuyển động như thế nào?',
      options: [
        'Dao động quanh vị trí cân bằng cố định',
        'Chuyển động hỗn loạn không ngừng và ở rất xa nhau so với kích thước phân tử',
        'Đứng yên tuyệt đối ở nhiệt độ phòng',
        'Chỉ chuyển động theo một phương nhất định',
      ],
      correctIndex: 1,
      explanation: 'Ở thể khí, khoảng cách giữa các phân tử rất lớn so với kích thước của chúng, lực tương tác rất yếu nên chúng chuyển động hỗn loạn không ngừng.',
    },
    {
      question: 'Nhiệt độ 27 °C trong thang nhiệt độ Kelvin (tuyệt đối) có giá trị bằng:',
      options: ['246 K', '300 K', '273 K', '327 K'],
      correctIndex: 1,
      explanation: 'T(K) = t(°C) + 273 = 27 + 273 = 300 K.',
    },
    {
      question: 'Đơn vị đo của nhiệt nóng chảy riêng λ trong hệ đơn vị chuẩn SI là:',
      options: ['J/(kg·K)', 'J/kg', 'J/K', 'W/m'],
      correctIndex: 1,
      explanation: 'Từ công thức Q = λ·m ⇒ λ = Q/m có đơn vị J/kg.',
    },
    {
      question: 'Nội năng của một khối khí lý tưởng phụ thuộc vào đại lượng nào sau đây?',
      options: ['Chỉ phụ thuộc vào thể tích', 'Chỉ phụ thuộc vào nhiệt độ tuyệt đối', 'Chỉ phụ thuộc vào áp suất', 'Không phụ thuộc nhiệt độ'],
      correctIndex: 1,
      explanation: 'Khí lý tưởng bỏ qua thế năng tương tác phân tử nên nội năng chỉ gồm tổng động năng chuyển động nhiệt, tức chỉ phụ thuộc vào nhiệt độ T.',
    },
    {
      question: 'Trong quá trình đẳng nhiệt của một lượng khí lý tưởng xác định, áp suất p và thể tích V liên hệ theo hệ thức nào?',
      options: ['p / V = hằng số', 'p · V = hằng số', 'V / T = hằng số', 'p / T = hằng số'],
      correctIndex: 1,
      explanation: 'Theo định luật Boyle: Trong quá trình đẳng nhiệt của một lượng khí xác định, áp suất tỉ lệ nghịch với thể tích (p·V = const).',
    },
    {
      question: 'Nén đẳng nhiệt một lượng khí lý tưởng từ thể tích 12 lít xuống còn 4 lít. Áp suất của khối khí sẽ:',
      options: ['Giảm 3 lần', 'Tăng 3 lần', 'Tăng 4 lần', 'Không đổi'],
      correctIndex: 1,
      explanation: 'p₁V₁ = p₂V₂ ⇒ p₂/p₁ = V₁/V₂ = 12/4 = 3 ⇒ Áp suất tăng 3 lần.',
    },
    {
      question: 'Động năng tịnh tiến trung bình của phân tử khí lý tưởng ở nhiệt độ tuyệt đối T được tính bằng công thức:',
      options: ['E_đ = (1/2)kT', 'E_đ = (3/2)kT', 'E_đ = (5/2)kT', 'E_đ = 3kT'],
      correctIndex: 1,
      explanation: 'Công thức động năng tịnh tiến trung bình của phân tử khí: E_đ = (3/2)·k·T với k = 1,38×10⁻²³ J/K.',
    },
    {
      question: 'Phương trình trạng thái khí lý tưởng cho n mol khí có dạng:',
      options: ['pV = nRT', 'pT = nRV', 'VT = nRp', 'pV = RT/n'],
      correctIndex: 0,
      explanation: 'Phương trình Clapeyron: pV = nRT (với R = 8,31 J/(mol·K)).',
    },
    {
      question: 'Lực từ tác dụng lên một đoạn dây dẫn thẳng dài l mang dòng điện I đặt trong từ trường đều B hợp với vectơ cảm ứng từ góc α có độ lớn:',
      options: ['F = B·I·l·cos α', 'F = B·I·l·sin α', 'F = B·I / l', 'F = B·l / I'],
      correctIndex: 1,
      explanation: 'Độ lớn lực từ tác dụng lên đoạn dây dẫn mang dòng điện: F = B·I·l·sin α.',
    },
    {
      question: 'Đơn vị đo của từ thông Φ trong hệ SI là:',
      options: ['Tesla (T)', 'Vêbe (Wb)', 'Ampe (A)', 'Henry (H)'],
      correctIndex: 1,
      explanation: 'Từ thông Φ = B·S·cos α có đơn vị là Vêbe (Wb), với 1 Wb = 1 T·m².',
    },
    {
      question: 'Một dòng điện xoay chiều có biểu thức i = 4√2 cos(100πt) (A). Cường độ dòng điện hiệu dụng và tần số của dòng điện này lần lượt là:',
      options: ['4√2 A và 100 Hz', '4 A và 50 Hz', '4 A và 100 Hz', '8 A và 50 Hz'],
      correctIndex: 1,
      explanation: 'I = I₀/√2 = 4√2 / √2 = 4 A; f = ω/(2π) = 100π/(2π) = 50 Hz.',
    },
    {
      question: 'Trong sóng điện từ lan truyền trong chân không, vectơ cường độ điện trường E và vectơ cảm ứng từ B tại mỗi điểm luôn:',
      options: [
        'Cùng phương và ngược pha',
        'Vuông góc nhau và cùng pha',
        'Vuông góc nhau và lệch pha π/2',
        'Song song nhau và cùng pha',
      ],
      correctIndex: 1,
      explanation: 'Sóng điện từ là sóng ngang: E, B, v đôi một vuông góc tạo thành tam diện thuận và E, B luôn dao động cùng pha.',
    },
    {
      question: 'Một máy biến áp lý tưởng có cuộn sơ cấp 1000 vòng, cuộn thứ cấp 200 vòng. Đặt điện áp hiệu dụng 220 V vào cuộn sơ cấp thì điện áp hiệu dụng hai đầu cuộn thứ cấp để hở là:',
      options: ['1100 V', '44 V', '110 V', '22 V'],
      correctIndex: 1,
      explanation: 'U₂/U₁ = N₂/N₁ ⇒ U₂ = 220 × (200/1000) = 44 V.',
    },
    {
      question: 'Hạt nhân nguyên tử ²³⁵₉₂U chứa bao nhiêu nơtron (neutron)?',
      options: ['92', '235', '143', '327'],
      correctIndex: 2,
      explanation: 'Số nơtron N = A - Z = 235 - 92 = 143.',
    },
    {
      question: 'Hạt nhân càng bền vững khi đại lượng nào sau đây của nó càng lớn?',
      options: ['Số khối A', 'Độ hụt khối Δm', 'Năng lượng liên kết riêng W_lkr', 'Số proton Z'],
      correctIndex: 2,
      explanation: 'Mức độ bền vững của hạt nhân được đặc trưng bởi năng lượng liên kết riêng (năng lượng liên kết tính trên 1 nucleon).',
    },
    {
      question: 'Tia nào sau đây KHÔNG bị lệch trong điện trường và từ trường?',
      options: ['Tia α', 'Tia β⁻', 'Tia β⁺', 'Tia γ'],
      correctIndex: 3,
      explanation: 'Tia γ là sóng điện từ có bước sóng rất ngắn, không mang điện tích nên không bị lệch trong điện trường và từ trường.',
    },
    {
      question: 'Phản ứng tổng hợp hai hạt nhân nhẹ thành một hạt nhân nặng hơn (như ²₁H + ³₁H → ⁴₂He + ¹₀n) được gọi là:',
      options: ['Phản ứng phân hạch', 'Phản ứng nhiệt hạch', 'Phóng xạ alpha', 'Phóng xạ beta'],
      correctIndex: 1,
      explanation: 'Tổng hợp các hạt nhân nhẹ thành hạt nhân nặng hơn tỏa năng lượng là phản ứng nhiệt hạch.',
    },
    {
      question: 'Một chất phóng xạ có chu kỳ bán rã T = 10 ngày. Sau thời gian t = 30 ngày, tỉ lệ phần trăm số hạt nhân ban đầu còn lại chưa bị phân rã là:',
      options: ['50%', '25%', '12,5%', '6,25%'],
      correctIndex: 2,
      explanation: 'N/N₀ = 2^(-t/T) = 2^(-30/10) = 2⁻³ = 1/8 = 12,5%.',
    },
  ],
  trueFalseQuestions: [
    {
      prompt:
        'Câu 1. Dùng một ấm đun nước bằng điện có công suất 1500 W để đun 1,5 kg nước từ nhiệt độ ban đầu 20 °C đến khi sôi ở 100 °C. Biết nhiệt dung riêng của nước c = 4200 J/(kg·K) và hiệu suất của ấm là 80%.',
      statements: [
        {
          label: 'a',
          text: 'Nhiệt lượng có ích cần cung cấp để nước tăng từ 20 °C lên 100 °C là 504 kJ.',
          isTrue: true,
          explanation: 'Q_ích = m·c·Δt = 1,5 × 4200 × (100 - 20) = 504 000 J = 504 kJ ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Nhiệt lượng toàn phần mà ấm điện đã tiêu thụ trong quá trình đun là 630 kJ.',
          isTrue: true,
          explanation: 'Q_tp = Q_ích / H = 504 / 0,8 = 630 kJ ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Thời gian cần thiết để đun sôi lượng nước trên là 6 phút.',
          isTrue: false,
          explanation: 't = Q_tp / P = 630 000 / 1500 = 420 giây = 7 phút (không phải 6 phút) ⇒ Sai.',
        },
        {
          label: 'd',
          text: 'Trong suốt quá trình nước đang sôi ở áp suất chuẩn 1 atm, nhiệt độ của nước tiếp tục tăng mạnh theo thời gian.',
          isTrue: false,
          explanation: 'Trong suốt quá trình sôi ở áp suất không đổi, nhiệt lượng cung cấp dùng để hóa hơi nên nhiệt độ nước giữ nguyên ở 100 °C ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 2. Một lượng khí lý tưởng xác định chứa trong một xi-lanh kín có pít-tông chuyển động không ma sát. Ban đầu (trạng thái 1), khí có áp suất p₁ = 1,0×10⁵ Pa, thể tích V₁ = 4 lít, nhiệt độ T₁ = 300 K. Người ta nung nóng đẳng áp khối khí sang trạng thái 2 có nhiệt độ T₂ = 450 K.',
      statements: [
        {
          label: 'a',
          text: 'Quá trình biến đổi từ trạng thái 1 sang trạng thái 2 tuân theo định luật Charles.',
          isTrue: true,
          explanation: 'Quá trình đẳng áp tuân theo định luật Charles: V/T = hằng số ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Thể tích của khối khí ở trạng thái 2 là 6 lít.',
          isTrue: true,
          explanation: 'V₂ = V₁·(T₂/T₁) = 4 × (450/300) = 6 lít ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Công mà khối khí đã thực hiện khi giãn nở đẩy pít-tông từ trạng thái 1 sang trạng thái 2 là 200 J.',
          isTrue: true,
          explanation: 'A = p·ΔV = 1,0×10⁵ × (6 - 4)×10⁻³ = 200 J ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Vì nhiệt độ tăng nên nội năng của khối khí giảm đi.',
          isTrue: false,
          explanation: 'Khí lý tưởng có nội năng tỉ lệ thuận với T; nhiệt độ tăng nên nội năng TĂNG ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 3. Một khung dây dẫn phẳng hình vuông cạnh a = 10 cm gồm N = 200 vòng dây được đặt trong một từ trường đều có vectơ cảm ứng từ B vuông góc với mặt phẳng khung dây. Trong khoảng thời gian Δt = 0,05 s, độ lớn cảm ứng từ giảm đều từ 0,4 T xuống còn 0,1 T.',
      statements: [
        {
          label: 'a',
          text: 'Diện tích của mỗi vòng dây là S = 0,01 m².',
          isTrue: true,
          explanation: 'S = a² = (0,1 m)² = 0,01 m² ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Độ biến thiên từ thông qua toàn bộ khung dây trong khoảng thời gian trên có độ lớn là 0,6 Wb.',
          isTrue: true,
          explanation: '|ΔΦ| = N·S·|ΔB| = 200 × 0,01 × |0,1 - 0,4| = 0,6 Wb ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Suất điện động cảm ứng xuất hiện trong khung dây có độ lớn bằng 12 V.',
          isTrue: true,
          explanation: '|e_c| = |ΔΦ|/Δt = 0,6 / 0,05 = 12 V ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Theo định luật Lenz, cảm ứng từ do dòng điện cảm ứng sinh ra ngược chiều với từ trường ban đầu B.',
          isTrue: false,
          explanation: 'Từ thông đang GIẢM nên từ trường cảm ứng phải CÙNG CHIỀU với B để chống lại sự giảm ⇒ Sai.',
        },
      ],
    },
    {
      prompt:
        'Câu 4. Trong y học hạt nhân, đồng vị phóng xạ Iốt ¹³¹₅₃I (phóng xạ β⁻) có chu kỳ bán rã T = 8 ngày được dùng để chẩn đoán và điều trị bệnh tuyến giáp. Một bệnh nhân được tiêm một liều thuốc có độ phóng xạ ban đầu H₀ = 400 MBq.',
      statements: [
        {
          label: 'a',
          text: 'Hạt nhân con sinh ra sau phóng xạ β⁻ của ¹³¹₅₃I có số khối A = 131 và điện tích hạt nhân Z = 54.',
          isTrue: true,
          explanation: 'Phóng xạ β⁻ (⁰₋₁e): A giữ nguyên 131, Z tăng thêm 1 thành 54 (¹³¹₅₄Xe) ⇒ Đúng.',
        },
        {
          label: 'b',
          text: 'Sau 16 ngày kể từ lúc tiêm, độ phóng xạ của liều thuốc còn lại là 100 MBq.',
          isTrue: true,
          explanation: 't = 16 ngày = 2T ⇒ H = H₀ / 2² = 400 / 4 = 100 MBq ⇒ Đúng.',
        },
        {
          label: 'c',
          text: 'Hằng số phóng xạ của ¹³¹I xấp xỉ 1,0×10⁻⁶ s⁻¹.',
          isTrue: true,
          explanation: 'λ = ln 2 / (8 × 86400) ≈ 0,6931 / 691200 ≈ 1,003×10⁻⁶ s⁻¹ ⇒ Đúng.',
        },
        {
          label: 'd',
          text: 'Chu kỳ bán rã của ¹³¹I giảm đi khi nhiệt độ cơ thể bệnh nhân tăng cao.',
          isTrue: false,
          explanation: 'Quá trình phóng xạ là đặc tính bên trong hạt nhân, hoàn toàn không phụ thuộc nhiệt độ hay áp suất bên ngoài ⇒ Sai.',
        },
      ],
    },
  ],
  shortAnswerQuestions: [
    {
      question:
        'Câu 1. Người ta thực hiện công 120 J để nén khí trong một xi-lanh. Biết khí truyền ra môi trường xung quanh nhiệt lượng 40 J. Tính độ biến thiên nội năng ΔU của khí (đơn vị: J).',
      correctAnswer: '80',
      acceptedAnswers: ['80'],
      unit: 'J',
      explanation: 'Nguyên lý I nhiệt động lực học: ΔU = Q + A = -40 + 120 = 80 J (khí nhận công A > 0, tỏa nhiệt Q < 0).',
    },
    {
      question:
        'Câu 2. Cần cung cấp nhiệt lượng tối thiểu bao nhiêu kJ để làm nóng chảy hoàn toàn 2 kg nước đá ở 0 °C? Biết nhiệt nóng chảy riêng của nước đá là 3,34×10⁵ J/kg.',
      correctAnswer: '668',
      acceptedAnswers: ['668'],
      unit: 'kJ',
      explanation: 'Q = λ·m = 3,34×10⁵ × 2 = 6,68×10⁵ J = 668 kJ.',
    },
    {
      question:
        'Câu 3. Một bình kín thể tích 8,31 lít chứa 0,5 mol khí lý tưởng ở nhiệt độ 27 °C. Biết R = 8,31 J/(mol·K). Áp suất khí trong bình bằng bao nhiêu kPa?',
      correctAnswer: '150',
      acceptedAnswers: ['150'],
      unit: 'kPa',
      explanation: 'p = nRT / V = (0,5 × 8,31 × 300) / (8,31×10⁻³) = 150 000 Pa = 150 kPa.',
    },
    {
      question:
        'Câu 4. Một đoạn dây dẫn thẳng dài 0,5 m mang dòng điện 4 A đặt vuông góc với đường sức của từ trường đều có cảm ứng từ B = 0,2 T. Độ lớn lực từ tác dụng lên đoạn dây dẫn bằng bao nhiêu Newton (N)?',
      correctAnswer: '0.4',
      acceptedAnswers: ['0.4', '0,4'],
      unit: 'N',
      explanation: 'F = B·I·l·sin 90° = 0,2 × 4 × 0,5 × 1 = 0,4 N.',
    },
    {
      question:
        'Câu 5. Một khung dây quay đều trong từ trường đều tạo ra suất điện động xoay chiều có giá trị cực đại E₀ = 120√2 V. Giá trị hiệu dụng của suất điện động này bằng bao nhiêu Vôn (V)?',
      correctAnswer: '120',
      acceptedAnswers: ['120'],
      unit: 'V',
      explanation: 'E = E₀ / √2 = 120√2 / √2 = 120 V.',
    },
    {
      question:
        'Câu 6. Hạt nhân ⁴₂He có độ hụt khối Δm = 0,0304 amu. Lấy 1 amu·c² = 931,5 MeV. Tính năng lượng liên kết riêng của hạt nhân ⁴₂He (đơn vị: MeV/nucleon, làm tròn đến hàng phần trăm).',
      correctAnswer: '7.08',
      acceptedAnswers: ['7.08', '7,08'],
      unit: 'MeV/nucl',
      explanation: 'W_lk = 0,0304 × 931,5 = 28,3176 MeV ⇒ W_lkr = 28,3176 / 4 = 7,0794 ≈ 7,08 MeV/nucleon.',
    },
  ],
};
