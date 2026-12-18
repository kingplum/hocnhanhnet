import crypto from 'crypto';
import type { GoogleGenAI } from '@google/genai';
import { storage } from './storage.ts';
import type { EmailPrivateConfig } from './storage.ts';
import type {
  AutoArticleDraft,
  AutoFrequency,
  AutoPublishLog,
  AutoPublisherState,
  AutoTopicItem,
  CmsData,
  GradeLevel,
  QuizQuestion,
  StudyArticleItem,
  SubjectName,
} from '../src/types/hocnhanh.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

export interface AutoPublisherDeps {
  getAiClient: () => GoogleGenAI;
  sendMail: (
    cfg: EmailPrivateConfig,
    toList: string[],
    subject: string,
    htmlBody: string,
  ) => Promise<{ sent: boolean; detail: string }>;
  escapeHtml: (value: string) => string;
  getDefaultBaseUrl: () => string;
}

export const BUILTIN_THPT_TOPICS: Array<{
  subject: SubjectName;
  grade: GradeLevel;
  topic: string;
  keywords: string;
  style: AutoTopicItem['style'];
}> = [
  {
    subject: 'Toán học',
    grade: 'Lớp 12',
    topic: 'Phương pháp ghép trục giải nhanh Tương giao & Cực trị hàm hợp',
    keywords: 'ghép trục, hàm hợp f(u(x)), bảng biến thiên, số nghiệm phương trình',
    style: 'memory_hacks',
  },
  {
    subject: 'Toán học',
    grade: 'Lớp 12',
    topic: 'Mẹo tính nhanh Tích phân từng phần & Đổi biến số thi THPTQG',
    keywords: 'múa cột tích phân, nhất log nhì đa tam lượng tứ mũ, tích phân hàm ẩn',
    style: 'quick_summary',
  },
  {
    subject: 'Toán học',
    grade: 'THPTQG',
    topic: 'Hình học Oxyz: Công thức khoảng cách, góc và mặt cầu ngoại tiếp',
    keywords: 'vectơ pháp tuyến, phương trình mặt phẳng, đường thẳng Oxyz, tâm mặt cầu',
    style: 'exam_strategy',
  },
  {
    subject: 'Vật lý',
    grade: 'Lớp 12',
    topic: 'Mạch điện xoay chiều RLC: Mẹo nhớ độ lệch pha & cộng hưởng điện',
    keywords: 'cảm kháng ZL, dung kháng ZC, cộng hưởng điện, giản đồ vectơ Fresnel',
    style: 'memory_hacks',
  },
  {
    subject: 'Vật lý',
    grade: 'Lớp 12',
    topic: 'Sóng cơ & Giao thoa sóng: Công thức cực đại cực tiểu trong 30 giây',
    keywords: 'bước sóng lambda, giao thoa hai nguồn cùng pha, sóng dừng hai đầu cố định',
    style: 'quick_summary',
  },
  {
    subject: 'Hóa học',
    grade: 'Lớp 12',
    topic: 'Tổng ôn Este - Lipit: Phản ứng xà phòng hóa và mẹo quy đổi hỗn hợp',
    keywords: 'este đơn chức, thủy phân NaOH, chỉ số xà phòng hóa, dồn chất este',
    style: 'exam_strategy',
  },
  {
    subject: 'Hóa học',
    grade: 'Lớp 11',
    topic: 'Cân bằng hóa học & pH dung dịch: Cách tính nhanh không nhầm dấu',
    keywords: 'nguyên lý Le Chatelier, hằng số cân bằng Kc, pH axit mạnh bazơ mạnh',
    style: 'quick_summary',
  },
  {
    subject: 'Tiếng Anh',
    grade: 'THPTQG',
    topic: 'Mẹo đạt 9+ bài Đọc hiểu & Điền từ tiếng Anh THPTQG theo ngữ cảnh',
    keywords: 'skimming scanning, collocations, mệnh đề quan hệ rút gọn, câu hỏi suy luận',
    style: 'exam_strategy',
  },
  {
    subject: 'Tiếng Anh',
    grade: 'Lớp 12',
    topic: 'Cấu trúc Đảo ngữ, Câu điều kiện hỗn hợp & Động từ khuyết thiếu hay ra thi',
    keywords: 'inversion, never have I, mixed conditionals, modal verbs in the past',
    style: 'memory_hacks',
  },
  {
    subject: 'Ngữ văn',
    grade: 'THPTQG',
    topic: 'Công thức viết đoạn Nghị luận xã hội 200 chữ & Bài văn 600 chữ đạt điểm tối đa',
    keywords: 'mở bài trực tiếp, dẫn chứng thời sự, phản đề sắc bén, liên hệ bản thân',
    style: 'deep_guide',
  },
  {
    subject: 'Sinh học',
    grade: 'Lớp 12',
    topic: 'Quy luật di truyền Menđen & Tương tác gen: Tỉ lệ kiểu hình kinh điển',
    keywords: 'phân li độc lập, hoán vị gen, tỉ lệ 9:3:3:1, 9:7, phả hệ di truyền',
    style: 'memory_hacks',
  },
  {
    subject: 'Ôn thi',
    grade: 'THPTQG',
    topic: 'Chiến thuật phân bổ 50–90 phút làm bài trắc nghiệm: Chống liệt & tối đa hóa điểm số',
    keywords: 'chiến thuật 3 vòng, khoanh vùng câu 8+, quản lý đồng hồ, kiểm tra phiếu tô',
    style: 'exam_strategy',
  },
];

export function computeNextRunAt(
  frequency: AutoFrequency,
  publishTime: string,
  fromDate = new Date(),
  forceAdvance = false,
): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(publishTime.trim());
  const hours = match ? Math.min(23, Math.max(0, Number(match[1]))) : 7;
  const minutes = match ? Math.min(59, Math.max(0, Number(match[2]))) : 30;

  const stepDaysMap: Record<AutoFrequency, number> = {
    daily: 1,
    every_2_days: 2,
    every_3_days: 3,
    weekly: 7,
  };
  const stepDays = stepDaysMap[frequency] || 1;

  const target = new Date(fromDate.getTime());
  target.setSeconds(0, 0);
  target.setHours(hours, minutes, 0, 0);

  if (forceAdvance || target.getTime() <= fromDate.getTime()) {
    target.setDate(target.getDate() + stepDays);
  }
  return target.toISOString();
}

function appendLog(
  state: AutoPublisherState,
  level: AutoPublishLog['level'],
  message: string,
): void {
  const entry: AutoPublishLog = {
    id: `log-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    timestamp: new Date().toISOString(),
    level,
    message,
  };
  state.logs = [entry, ...state.logs].slice(0, 60);
}

interface SubjectTemplateBank {
  keyPoints: (topic: string, kw: string[]) => string[];
  memoryHacks: (topic: string, kw: string[]) => string[];
  commonTraps: (topic: string) => string[];
  sectionBody: (topic: string, grade: GradeLevel, kw: string[]) => string;
  quiz: (topic: string) => QuizQuestion[];
}

const SUBJECT_BANKS: Record<SubjectName, SubjectTemplateBank> = {
  'Toán học': {
    keyPoints: (topic, kw) => [
      `Nắm vững định nghĩa, tập xác định và điều kiện tồn tại cốt lõi của chuyên đề "${topic}".`,
      `Thành thạo quy trình 3 bước: phân tích giả thiết → chọn mô hình biến đổi/đạo hàm/hình học phù hợp → kiểm tra điều kiện biên.`,
      kw.length
        ? `Trọng tâm từ khóa bắt buộc ghi nhớ: ${kw.join(', ')}.`
        : 'Liên kết chặt chẽ giữa đại số, bảng biến thiên và đồ thị hàm số để rút ngắn thời gian tính toán.',
      'Phân loại nhanh dạng bài nhận biết (15–30 giây) và vận dụng (1.5–3 phút) trong cấu trúc đề THPTQG.',
    ],
    memoryHacks: (_topic, kw) => [
      'Quy tắc "Nhìn điều kiện trước khi biến đổi": Gạch chân ngay tập xác định (mẫu khác 0, biểu thức trong căn ≥ 0, trong log > 0) ngay khi đọc đề.',
      'Mẹo thử giá trị đặc biệt (Table / CALC trên Casio fx-580VN X) để loại nhanh 2–3 đáp án nhiễu trước khi giải tự luận.',
      kw[0]
        ? `Ghi chú sơ đồ 1 trang cho "${kw[0]}" và dán vào góc học tập để ôn lặp lại sau 24 giờ.`
        : 'Lập bảng đối chiếu dấu đạo hàm / hệ số góc theo mẫu chuẩn để nhìn phát ra ngay chiều biến thiên.',
    ],
    commonTraps: () => [
      'Quên kiểm tra điều kiện xác định hoặc quên loại nghiệm ngoại lai sau khi bình phương / khử mẫu.',
      'Nhầm lẫn dấu ở bước đổi chiều bất phương trình khi nhân/chia với biểu thức âm hoặc cơ số 0 < a < 1.',
      'Đọc sót yêu cầu đề bài: hỏi "số nghiệm nguyên", "tổng các nghiệm" hay "giá trị lớn nhất trên đoạn [a; b]".',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Tổng quan chuyên đề (${grade})
Chuyên đề **${topic}** thuộc nhóm kiến thức có tần suất xuất hiện cao trong đề kiểm tra định kỳ và đề thi tốt nghiệp THPT Quốc Gia. Mục tiêu khi ôn tập phần này là vừa chắc bản chất để không mất điểm câu nhận biết, vừa đủ phản xạ bấm máy – suy luận nhanh ở nhóm câu 8+ điểm.

### 2. Sơ đồ tư duy 3 bước xử lý bài tập
1. **Bước 1 — Khóa điều kiện & nhận diện dạng**: Đọc kỹ yêu cầu câu hỏi, xác định miền giá trị hoặc yếu tố hình học cố định${kw.length ? ` (đặc biệt chú ý: **${kw.join('**, **')}**)` : ''}.
2. **Bước 2 — Biến đổi tinh gọn**: Ưu tiên phương pháp đặt ẩn phụ, lập bảng biến thiên, ghép trục hoặc dùng công thức tính nhanh chuẩn xác thay vì khai triển rườm rà.
3. **Bước 3 — Kiểm chứng nhanh**: Thử lại nghiệm biên hoặc thay một giá trị cụ thể của tham số $m$ bằng máy tính cầm tay để chắc chắn không sai dấu.

### 3. Lịch trình tự luyện đề xuất (45 phút)
- **10 phút đầu**: Đọc lại hệ thống công thức & ví dụ mẫu, tự viết lại không nhìn tài liệu.
- **25 phút chính**: Làm liên tiếp 10–12 câu trắc nghiệm từ dễ đến vận dụng, bấm đồng hồ nghiêm túc.
- **10 phút cuối**: Ghi lại toàn bộ câu làm sai vào "Sổ tay lỗi sai Toán học" và ôn lại sau 3 ngày.`,
    quiz: (topic) => [
      {
        question: `Khi bắt đầu giải một bài toán thuộc chuyên đề "${topic}", thao tác đầu tiên giúp tránh mất điểm oan là gì?`,
        options: [
          'Đặt điều kiện xác định và gạch chân yêu cầu chính xác của đề bài',
          'Khai triển toàn bộ biểu thức ra đa thức bậc cao ngay lập tức',
          'Bỏ qua tập xác định để tiết kiệm thời gian',
          'Chọn ngẫu nhiên đáp án dài nhất',
        ],
        correctIndex: 0,
        explanation: 'Rất nhiều câu bẫy THPTQG cài nghiệm vi phạm tập xác định hoặc đổi yêu cầu từ "tìm nghiệm" sang "số nghiệm nguyên".',
      },
      {
        question: 'Cách sử dụng máy tính Casio fx-580VN X hiệu quả nhất khi ôn thi Toán trắc nghiệm là gì?',
        options: [
          'Chỉ dùng máy tính và không cần hiểu công thức',
          'Kết hợp giải tự luận nắm bản chất và dùng CALC/TABLE để kiểm chứng nhanh đáp án',
          'Bấm máy mọi câu kể cả câu lý thuyết nhận biết 5 giây',
          'Không bao giờ dùng máy tính để kiểm tra lại dấu',
        ],
        correctIndex: 1,
        explanation: 'Hiểu bản chất giúp xử lý câu chống bấm máy (chứa tham số ẩn), còn máy tính giúp tăng tốc và giảm 90% lỗi tính nhầm.',
      },
      {
        question: 'Sau khi làm xong bộ câu hỏi luyện tập chuyên đề, bước nào giúp tăng điểm bền vững nhất?',
        options: [
          'Chuyển sang làm ngay 5 đề mới mà không xem lại lỗi sai',
          'Chỉ ghi nhớ đáp án A/B/C/D của câu vừa làm',
          'Phân tích nguyên nhân sai (sai công thức, sai dấu, đọc nhầm đề) và ôn lặp lại sau 1–3 ngày',
          'Học thuộc lòng số liệu trong bài mẫu',
        ],
        correctIndex: 2,
        explanation: 'Ghi chép lỗi sai theo nhóm nguyên nhân kết hợp lặp lại ngắt quãng giúp loại bỏ hoàn toàn lỗi lặp lại khi vào phòng thi.',
      },
    ],
  },
  'Vật lý': {
    keyPoints: (topic, kw) => [
      `Hiểu rõ bản chất vật lý, ý nghĩa từng đại lượng và đơn vị chuẩn SI trong "${topic}".`,
      'Nắm chắc mối liên hệ giữa các đại lượng qua phương trình, đồ thị thời gian và phương pháp vectơ/vòng tròn lượng giác.',
      kw.length
        ? `Các khái niệm trọng tâm cần thuộc lòng: ${kw.join(', ')}.`
        : 'Phân biệt rạch ròi đại lượng cực đại, hiệu dụng và tức thời.',
      'Biết cách lập tỉ số giữa hai trạng thái để triệt tiêu hằng số, rút ngắn 50% thời gian tính toán.',
    ],
    memoryHacks: (_topic, kw) => [
      'Luôn đổi toàn bộ đại lượng về hệ đơn vị chuẩn SI (m, s, kg, rad, Hz, Ω) trước khi thay số — trừ trường hợp lập tỉ số cùng đơn vị.',
      'Vẽ nhanh sơ đồ vòng tròn lượng giác hoặc giản đồ vectơ thay vì giải phương trình lượng giác dài dòng.',
      kw[0]
        ? `Tạo thẻ Flashcard đối chiếu công thức – đơn vị cho nhóm "${kw[0]}".`
        : 'Nhớ nhanh thứ tự pha bằng cụm câu ngắn và kiểm tra thứ nguyên (đơn vị hai vế phải khớp nhau).',
    ],
    commonTraps: () => [
      'Nhầm giữa giá trị hiệu dụng và giá trị cực đại (thiếu hệ số √2) hoặc nhầm tần số f với tần số góc ω = 2πf.',
      'Quên đổi đơn vị cm ↔ m, ms ↔ s, μF ↔ F, mH ↔ H khi bấm máy tính.',
      'Đọc nhầm trục tọa độ trên đồ thị (trục hoành là thời gian t hay khoảng cách x, đơn vị là ms hay s).',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Trọng tâm lý thuyết (${grade})
Chuyên đề **${topic}** đòi hỏi học sinh vừa nắm chắc câu lý thuyết đếm ý đúng/sai, vừa thành thạo kỹ năng đọc đồ thị và tính nhanh bài tập trắc nghiệm.

### 2. Phương pháp giải nhanh chuẩn phòng thi
1. **Chuẩn hóa dữ kiện**: Tóm tắt nhanh các đại lượng đề cho, kiểm tra ngay đơn vị SI${kw.length ? ` và nhận diện nhóm công thức liên quan tới **${kw.join('**, **')}**` : ''}.
2. **Ưu tiên lập tỉ số & hình học hóa**: Khi đề thay đổi một thông số (ví dụ tăng chiều dài, thay đổi tần số), hãy viết biểu thức tỉ lệ trước khi bấm số.
3. **Đọc đồ thị theo 3 mốc vàng**: Xác định biên độ (đỉnh đồ thị) → chu kỳ/bước sóng (khoảng cách giữa 2 điểm cùng trạng thái) → trạng thái ban đầu tại $t = 0$.

### 3. Kế hoạch tự ôn 40 phút
- **10 phút**: Tổng ôn bảng công thức + đơn vị + các câu hỏi lý thuyết hay bị bẫy.
- **20 phút**: Giải 10 câu tính toán có sử dụng vòng tròn lượng giác / lập tỉ số.
- **10 phút**: Tự kiểm tra lại các lỗi đổi đơn vị và chốt ghi chú ngắn.`,
    quiz: (topic) => [
      {
        question: `Lỗi phổ biến nhất khiến học sinh mất điểm ở các câu tính toán chuyên đề "${topic}" là gì?`,
        options: [
          'Quên đổi đơn vị chuẩn SI (cm, ms, μF) hoặc nhầm giữa f và ω',
          'Viết công thức trước khi thay số',
          'Vẽ hình minh họa nhanh ra nháp',
          'Kiểm tra lại đơn vị kết quả',
        ],
        correctIndex: 0,
        explanation: 'Đề thi Vật lý thường trộn đơn vị cm, ms, mH, μF để kiểm tra độ cẩn thận khi quy đổi về hệ SI.',
      },
      {
        question: 'Khi đề bài Vật lý cho hai trạng thái của cùng một hệ và yêu cầu so sánh một đại lượng, cách nhanh nhất là gì?',
        options: [
          'Tính riêng từng hằng số trung gian dù đề không cho',
          'Lập tỉ số giữa hai trạng thái để triệt tiêu các đại lượng không đổi',
          'Đoán đáp án theo cảm tính',
          'Bỏ qua dữ kiện ban đầu',
        ],
        correctIndex: 1,
        explanation: 'Lập tỉ số giúp rút gọn hằng số (như π, g, khối lượng), tránh sai số làm tròn và giải nhanh gấp đôi.',
      },
      {
        question: 'Khi gặp câu hỏi đồ thị trong đề Vật lý THPTQG, thứ tự đọc đồ thị hợp lý nhất là gì?',
        options: [
          'Chỉ nhìn hình dáng đường cong mà bỏ qua đơn vị trên trục',
          'Đọc tên & đơn vị 2 trục → xác định giá trị cực đại → xác định chu kỳ/bước sóng và điểm t = 0',
          'Bấm máy ngẫu nhiên các số xuất hiện trên hình',
          'Luôn coi điểm cắt trục tung là biên độ cực đại',
        ],
        correctIndex: 1,
        explanation: 'Đọc đúng tên trục và đơn vị (ms, cm, mA...) quyết định hoàn toàn độ chính xác của các bước sau.',
      },
    ],
  },
  'Hóa học': {
    keyPoints: (topic, kw) => [
      `Nắm vững tính chất hóa học đặc trưng, điều kiện phản ứng và hiện tượng nhận biết của "${topic}".`,
      'Thành thạo bộ 4 định luật bảo toàn cốt lõi: Bảo toàn khối lượng, Bảo toàn nguyên tố, Bảo toàn điện tích và Bảo toàn Electron.',
      kw.length
        ? `Từ khóa & dạng bài trọng điểm: ${kw.join(', ')}.`
        : 'Hiểu rõ bản chất phản ứng trao đổi ion và oxi hóa – khử để không phải viết quá nhiều phương trình.',
      'Chú ý các trường hợp ngoại lệ về màu kết tủa, khí thoát ra và phản ứng tạo muối phụ.',
    ],
    memoryHacks: (_topic, kw) => [
      'Gặp hỗn hợp nhiều chất cùng dãy đồng đẳng/cùng bản chất → nghĩ ngay tới **Quy đổi / Dồn chất** thay vì đặt 4–5 ẩn.',
      'Với bài toán kim loại tác dụng HNO3: luôn đặt câu hỏi kiểm tra xem có sinh ra muối **NH4NO3** hay không (đặc biệt với Mg, Al, Zn).',
      kw[0]
        ? `Ôn tập trung chuỗi phản ứng mẫu của "${kw[0]}" kèm màu sắc kết tủa/dung dịch.`
        : 'Ghi nhớ nhanh dãy điện hóa và bảng tính tan qua câu vè quen thuộc để xử lý gọn câu lý thuyết đếm.',
    ],
    commonTraps: () => [
      'Bỏ sót sản phẩm khử NH4NO3 trong bài toán HNO3 hoặc quên kiểm tra chất dư – chất hết.',
      'Nhầm lẫn số mol nguyên tử với số mol phân tử (O vs O2, H vs H2, nhóm -COO- trong este đa chức).',
      'Sai câu lý thuyết đếm số phát biểu đúng do nhầm điều kiện nhiệt độ, xúc tác hoặc trạng thái tồn tại.',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Bức tranh kiến thức (${grade})
Chuyên đề **${topic}** là phần dễ ghi điểm chắc tay nếu bạn kết hợp nhuần nhuyễn lý thuyết bản chất với các định luật bảo toàn hiện đại${kw.length ? ` xoay quanh: **${kw.join('**, **')}**` : ''}.

### 2. Chiến thuật xử lý bài tập Hóa nhanh trong 60 giây
1. **Tóm tắt sơ đồ phản ứng**: Vẽ mũi tên chất đầu → sản phẩm, điền ngay số mol các chất tính được lên sơ đồ.
2. **Ưu tiên 4 định luật bảo toàn**:
   - **Bảo toàn nguyên tố** để liên kết chất đầu và sản phẩm mà không cần cân bằng phương trình phức tạp.
   - **Bảo toàn khối lượng & điện tích** để tính nhanh khối lượng muối khan trong dung dịch.
   - **Bảo toàn Electron** cho mọi phản ứng oxi hóa – khử.
3. **Rà soát chất dư & sản phẩm phụ**: Kiểm tra tổng số mol e cho – nhận và khối lượng muối để phát hiện ngay trường hợp đặc biệt.

### 3. Checklist tự ôn cuối buổi
- Đọc lại tối thiểu 10 phát biểu lý thuyết dễ nhầm của chuyên đề.
- Tự bấm lại 5 bài toán bảo toàn cơ bản mà không viết phương trình đầy đủ.`,
    quiz: (topic) => [
      {
        question: `Khi gặp bài toán hỗn hợp nhiều chất trong chuyên đề "${topic}", công cụ nào giúp giải nhanh nhất?`,
        options: [
          'Viết và cân bằng đầy đủ tất cả phương trình rồi đặt 5 ẩn số',
          'Vẽ sơ đồ phản ứng kết hợp Bảo toàn nguyên tố, Bảo toàn khối lượng và Bảo toàn Electron',
          'Chỉ tính theo chất đầu tiên trong đề bài',
          'Bỏ qua số mol của dung dịch phản ứng',
        ],
        correctIndex: 1,
        explanation: 'Sơ đồ hóa + các định luật bảo toàn giúp đi thẳng từ chất đầu tới chất cuối chỉ trong 2–3 dòng tính.',
      },
      {
        question: 'Trong bài toán kim loại mạnh (Mg, Al, Zn) tác dụng với dung dịch HNO3 loãng, điều gì cần kiểm tra ngay nếu đề không ghi "sản phẩm khử duy nhất"?',
        options: [
          'Khả năng tạo thêm muối amoni NH4NO3 trong dung dịch',
          'Kim loại không bao giờ phản ứng',
          'Không cần dùng bảo toàn electron',
          'Khí sinh ra chắc chắn chỉ có O2',
        ],
        correctIndex: 0,
        explanation: 'Mg, Al, Zn rất dễ khử N+5 xuống N-3 tạo muối NH4NO3, đây là bẫy kinh điển của đề Hóa THPTQG.',
      },
      {
        question: 'Để không mất điểm ở câu lý thuyết "đếm số phát biểu đúng" môn Hóa học, cách làm hiệu quả là gì?',
        options: [
          'Đọc lướt rồi đoán theo số lượng phát biểu',
          'Gạch chân từ khóa tuyệt đối ("luôn", "chỉ", "tất cả", điều kiện nhiệt độ/xúc tác) và kiểm tra từng ý độc lập',
          'Mặc định ý nào dài nhất là ý đúng',
          'Không cần chú ý màu sắc kết tủa',
        ],
        correctIndex: 1,
        explanation: 'Các ý sai thường chỉ đổi một từ khóa nhỏ về điều kiện phản ứng, trạng thái hoặc tính tan.',
      },
    ],
  },
  'Ngữ văn': {
    keyPoints: (topic, kw) => [
      `Nắm rõ cấu trúc chuẩn, yêu cầu dung lượng và tiêu chí chấm điểm của dạng bài "${topic}".`,
      'Xây dựng hệ thống luận điểm mạch lạc (Mở bài trực diện → Giải thích → Phân tích & Dẫn chứng → Phản đề/Mở rộng → Liên hệ bản thân).',
      kw.length
        ? `Yếu tố tạo điểm sáng bài viết: ${kw.join(', ')}.`
        : 'Chọn lọc dẫn chứng xác thực, cập nhật và phân tích trúng trọng tâm thay vì kể lể dài dòng.',
      'Phân bổ thời gian chặt chẽ giữa Đọc hiểu (20–25 phút), Nghị luận xã hội và Nghị luận văn học.',
    ],
    memoryHacks: (_topic, kw) => [
      'Công thức 5 bước viết Nghị luận: **Giải thích ngắn → Biểu hiện/Thực trạng → Ý nghĩa/Tác động → Phản đề sắc sảo → Bài học nhận thức & hành động**.',
      'Chuẩn bị sẵn bộ 10 dẫn chứng "đa năng" (khoa học, giáo dục, thể thao, văn hóa, công nghệ) có thể áp dụng linh hoạt cho nhiều đề.',
      kw[0]
        ? `Lập dàn ý 5 dòng cho "${kw[0]}" trước khi đặt bút viết để tránh lạc đề hoặc lặp ý.`
        : 'Luôn có ít nhất 1 câu chủ đề rõ ràng ở đầu mỗi đoạn văn để giám khảo dễ bắt ý và cho trọn điểm.',
    ],
    commonTraps: () => [
      'Viết mở bài quá dài dòng, mất nhiều thời gian nhưng không nêu trực tiếp vấn đề nghị luận.',
      'Đưa dẫn chứng chung chung, thiếu tên nhân vật/sự kiện cụ thể hoặc chỉ kể chuyện mà không bình luận gắn với luận điểm.',
      'Viết quá dung lượng quy định ở câu đoạn văn 200 chữ hoặc tách thành nhiều đoạn khi đề yêu cầu viết 1 đoạn văn.',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Yêu cầu trọng tâm (${grade})
Chuyên đề **${topic}** là mảng quyết định khả năng bứt phá từ mức 7 lên 8.5–9+ điểm môn Ngữ văn. Điểm số cao không đến từ lời văn hoa mỹ sáo rỗng, mà đến từ **tư duy lập luận chặt chẽ, ý tứ rõ ràng và dẫn chứng thuyết phục**.

### 2. Khung dàn ý chuẩn chấm thi
1. **Mở bài (2–3 câu)**: Dẫn dắt ngắn gọn, đi thẳng vào vấn đề nghị luận${kw.length ? ` (gắn liền với các khía cạnh: **${kw.join('**, **')}**)` : ''}.
2. **Thân bài triển khai mạch lạc**:
   - **Giải thích**: Làm rõ khái niệm/từ khóa cốt lõi bằng 2–3 câu súc tích.
   - **Bàn luận & Chứng minh**: Chia 2–3 luận điểm rõ ràng, mỗi luận điểm có lý lẽ sắc bén + 1 dẫn chứng xác thực.
   - **Mở rộng & Phản đề**: Nhìn nhận mặt trái hoặc ranh giới của vấn đề để thể hiện tư duy đa chiều.
3. **Kết bài / Bài học**: Rút ra thông điệp hành động cụ thể của người trẻ hôm nay, không sáo mòn.

### 3. Mẹo quản lý thời gian phòng thi (120 phút)
- Dành 5 phút đọc toàn đề và gạch dàn ý bằng bút chì trước khi viết.
- Trình bày sạch đẹp, tách đoạn hợp lý, tuyệt đối không để trống câu Đọc hiểu.`,
    quiz: (topic) => [
      {
        question: `Yếu tố quan trọng nhất giúp bài viết chuyên đề "${topic}" đạt điểm cao trong thang chấm THPTQG là gì?`,
        options: [
          'Lập luận chặt chẽ, đúng trọng tâm, đủ các ý cơ bản kèm dẫn chứng thuyết phục',
          'Viết thật dài dù lặp ý và xa rời yêu cầu đề',
          'Dùng thật nhiều từ ngữ khó hiểu nhưng không có luận điểm rõ ràng',
          'Bỏ qua phần phản đề và liên hệ thực tế',
        ],
        correctIndex: 0,
        explanation: 'Biểu điểm Ngữ văn chấm theo từng ý cốt lõi và mức độ lập luận sâu sắc, sáng rõ.',
      },
      {
        question: 'Khi đề yêu cầu "viết một đoạn văn khoảng 200 chữ", thí sinh cần lưu ý hình thức nào?',
        options: [
          'Chia thành 3 đoạn nhỏ có xuống dòng thụt đầu dòng',
          'Trình bày gọn trong đúng 1 đoạn văn duy nhất, không xuống dòng tách đoạn, dung lượng cân đối',
          'Viết dài khoảng 3 trang giấy thi',
          'Chỉ gạch đầu dòng các ý chính',
        ],
        correctIndex: 1,
        explanation: 'Viết sai hình thức đoạn văn (tách nhiều đoạn hoặc gạch đầu dòng) sẽ bị trừ trực tiếp điểm hình thức.',
      },
      {
        question: 'Cách đưa dẫn chứng vào bài Nghị luận hiệu quả nhất là gì?',
        options: [
          'Kể lại toàn bộ tiểu sử nhân vật chiếm nửa bài viết',
          'Nêu ngắn gọn nhân vật/sự kiện cụ thể (2–3 câu) và phân tích ngay ý nghĩa liên kết với luận điểm',
          'Nói chung chung "nhiều người trên thế giới đã thành công"',
          'Không cần dẫn chứng vì chỉ cần lý lẽ',
        ],
        correctIndex: 1,
        explanation: 'Dẫn chứng ngắn gọn + phân tích gắn trực tiếp với luận điểm thể hiện tư duy nghị luận sắc bén.',
      },
    ],
  },
  'Tiếng Anh': {
    keyPoints: (topic, kw) => [
      `Nắm vững cấu trúc ngữ pháp, tín hiệu nhận biết và sắc thái nghĩa trong chuyên đề "${topic}".`,
      'Áp dụng chiến thuật đọc ngữ cảnh trước – sau chỗ trống (collocation, giới từ, từ loại, thì động từ) để chọn đáp án chính xác.',
      kw.length
        ? `Cụm kiến thức trọng tâm phải thuộc: ${kw.join(', ')}.`
        : 'Phân biệt nhanh các cặp từ dễ nhầm nghĩa (confusing words) và cụm động từ thông dụng.',
      'Rèn kỹ năng Skimming (đọc ý chính) và Scanning (định vị từ khóa) cho bài đọc hiểu dài.',
    ],
    memoryHacks: (_topic, kw) => [
      'Quy tắc "Đọc câu hỏi trước khi đọc đoạn văn": Gạch chân từ khóa (tên riêng, năm, từ phủ định NOT/EXCEPT) rồi quét đúng đoạn chứa thông tin.',
      'Học từ vựng theo cụm (Collocations & Phrasal Verbs) trong câu hoàn chỉnh thay vì học từng từ đơn lẻ.',
      kw[0]
        ? `Tự đặt 3 câu ví dụ thực tế cho mẫu "${kw[0]}" để chuyển từ trí nhớ ngắn hạn sang phản xạ.`
        : 'Với câu ngữ pháp, luôn loại trừ nhanh 2 đáp án sai cấu trúc/hòa hợp chủ vị trước khi xét nghĩa.',
    ],
    commonTraps: () => [
      'Dịch từng từ (word-by-word) từ tiếng Việt sang tiếng Anh nên chọn sai Collocation hoặc giới từ đi kèm.',
      'Bỏ sót từ phủ định (NOT, LEAST, EXCEPT) trong câu hỏi đọc hiểu dẫn đến chọn ngược đáp án.',
      'Chọn bẫy từ đồng nghĩa bề mặt ở bài đọc hiểu mà không kiểm tra đúng ngữ cảnh đoạn văn.',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Trọng tâm ôn thi (${grade})
Chuyên đề **${topic}** là chìa khóa giúp học sinh giữ vững mốc 8–9+ môn Tiếng Anh. Điểm khác biệt giữa học sinh 7 điểm và 9+ nằm ở **tốc độ nhận diện cấu trúc, vốn Collocations và kỹ thuật loại trừ đáp án nhiễu**.

### 2. Quy trình 3 bước làm bài chính xác
1. **Nhận diện dạng câu hỏi**: Xác định nhanh câu hỏi đang kiểm tra từ loại, thì động từ, mệnh đề, cụm từ cố định hay suy luận đọc hiểu${kw.length ? ` (lưu ý nhóm: **${kw.join('**, **')}**)` : ''}.
2. **Định vị manh mối ngữ cảnh**: Quan sát từ đứng ngay trước và sau chỗ trống (mạo từ, giới từ, trạng từ chỉ thời gian, liên từ nối ý).
3. **Loại trừ thông minh**: Gạch bỏ ngay đáp án sai ngữ pháp hoặc sai sắc thái nghĩa (tích cực/tiêu cực), sau đó đọc lại cả câu hoàn chỉnh để kiểm tra độ tự nhiên.

### 3. Luyện tập mỗi ngày 30 phút
- **10 phút**: Ôn 15 Collocations / Phrasal Verbs bằng Flashcard.
- **15 phút**: Làm 1 bài đọc hiểu + 1 bài đục lỗ có bấm giờ.
- **5 phút**: Note lại những từ mới xuất hiện trực tiếp trong đề vào sổ tay.`,
    quiz: (topic) => [
      {
        question: `Khi làm bài Đọc hiểu tiếng Anh liên quan tới "${topic}", chiến thuật nào tiết kiệm thời gian và chính xác nhất?`,
        options: [
          'Dịch chi tiết từng từ trong toàn bộ bài đọc trước khi xem câu hỏi',
          'Đọc câu hỏi & gạch chân từ khóa trước, sau đó Scanning đúng đoạn chứa thông tin để đối chiếu',
          'Đọc mỗi câu đầu tiên của bài rồi chọn tất cả đáp án',
          'Bỏ qua các câu hỏi có chữ NOT / EXCEPT',
        ],
        correctIndex: 1,
        explanation: 'Scanning theo từ khóa giúp tìm đúng bằng chứng trong đoạn văn và tránh bị đánh lừa bởi thông tin nhiễu.',
      },
      {
        question: 'Tại sao nhiều học sinh thường làm sai câu trắc nghiệm từ vựng (Collocations)?',
        options: [
          'Vì dịch từng từ riêng lẻ từ tiếng Việt sang mà không nhớ cụm từ cố định đi kèm nhau',
          'Vì đọc cả câu hoàn chỉnh trước khi chọn',
          'Vì kiểm tra giới từ đi sau chỗ trống',
          'Vì học từ vựng theo ngữ cảnh',
        ],
        correctIndex: 0,
        explanation: 'Tiếng Anh có các cụm kết hợp tự nhiên cố định (ví dụ: make a decision, take responsibility) không thể dịch rời từng từ.',
      },
      {
        question: 'Khi gặp một từ vựng mới trong bài đọc hiểu mà chưa biết nghĩa, bạn nên xử lý thế nào?',
        options: [
          'Dừng lại 5 phút cố nhớ và bỏ dở các câu sau',
          'Đọc câu trước và câu sau, chú ý các từ nối (however, therefore, such as) để đoán sắc thái và nghĩa trong ngữ cảnh',
          'Mặc định bỏ câu đó không tô đáp án',
          'Chọn đáp án có từ giống mặt chữ nhất',
        ],
        correctIndex: 1,
        explanation: 'Đề thi luôn đặt đủ ngữ cảnh và từ nối tương phản/giải thích để thí sinh suy luận được nghĩa từ mới.',
      },
    ],
  },
  'Sinh học': {
    keyPoints: (topic, kw) => [
      `Nắm rõ cơ chế sinh học, quy luật chi phối và mối quan hệ nhân – quả trong "${topic}".`,
      'Thành thạo cách tách từng cặp tính trạng độc lập rồi nhân xác suất trong bài toán di truyền.',
      kw.length
        ? `Khái niệm & tỉ lệ trọng điểm: ${kw.join(', ')}.`
        : 'Phân biệt chính xác các tỉ lệ kiểu gen, kiểu hình kinh điển và điều kiện nghiệm đúng.',
      'Rèn kỹ năng đọc sơ đồ phả hệ, bảng số liệu và phát biểu đếm ý đúng.',
    ],
    memoryHacks: (_topic, kw) => [
      'Gặp bài toán di truyền nhiều cặp gen: luôn **tách riêng từng cặp tính trạng** để xét tỉ lệ trước khi tổ hợp lại.',
      'Thuộc bảng tỉ lệ đặc trưng: 3:1 (trội hoàn toàn), 1:2:1 (trội không hoàn toàn), 9:7 / 9:6:1 / 15:1 (tương tác gen).',
      kw[0]
        ? `Vẽ sơ đồ cơ chế một trang cho "${kw[0]}" để phân biệt rõ nguyên liệu, nơi diễn ra và sản phẩm.`
        : 'Trong phả hệ: bố mẹ bình thường sinh con bị bệnh → bệnh do **gen lặn** quy định.',
    ],
    commonTraps: () => [
      'Nhầm lẫn giữa tỉ lệ kiểu gen với tỉ lệ kiểu hình, hoặc quên nhân hệ số hoán vị gen f/2.',
      'Đọc sót giả thiết "không xảy ra đột biến", "hoán vị gen xảy ra ở cả 2 giới" hay "chỉ ở giới cái".',
      'Nhầm nơi diễn ra các quá trình ở sinh vật nhân sơ và sinh vật nhân thực.',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Kiến thức cốt lõi (${grade})
Chuyên đề **${topic}** kết hợp chặt chẽ giữa lý thuyết cơ chế sinh học và tư duy xác suất – quy luật${kw.length ? `, nổi bật với các trọng tâm: **${kw.join('**, **')}**` : ''}.

### 2. Kỹ thuật giải nhanh bài tập Sinh học THPTQG
1. **Phân tích đề theo lớp dữ kiện**: Xác định đối tượng (nhân sơ/nhân thực, thực vật/động vật), quy luật di truyền chi phối và điều kiện đột biến/hoán vị.
2. **Tách nhỏ để tính nhanh**: Chia bài toán nhiều cặp gen thành từng cặp đơn lẻ, tính tỉ lệ giao tử rồi nhân tổ hợp.
3. **Kiểm tra chéo câu đếm ý**: Với dạng "Có bao nhiêu phát biểu đúng?", đánh dấu từng ý (Đ/S) thật rõ trên giấy nháp, tuyệt đối không nhẩm trong đầu.

### 3. Gợi ý tự ôn 40 phút
- Lập bảng so sánh các cơ chế dễ nhầm lẫn.
- Giải 8–10 câu trắc nghiệm phân tầng từ lý thuyết đến vận dụng xác suất.`,
    quiz: (topic) => [
      {
        question: `Phương pháp hiệu quả nhất để giải bài tập di truyền nhiều cặp tính trạng thuộc "${topic}" là gì?`,
        options: [
          'Lập bảng tổ hợp 64 ô cho mọi bài toán',
          'Tách riêng từng cặp tính trạng để phân tích quy luật, sau đó nhân xác suất các cặp độc lập',
          'Đoán tỉ lệ kiểu hình theo kinh nghiệm',
          'Bỏ qua dữ kiện về giới tính và hoán vị gen',
        ],
        correctIndex: 1,
        explanation: 'Tách từng cặp tính trạng giúp giảm độ phức tạp xuống phép nhân xác suất đơn giản và chính xác.',
      },
      {
        question: 'Trong bài toán phả hệ, nếu bố và mẹ đều bình thường nhưng sinh ra con gái bị bệnh thì có thể kết luận ngay điều gì?',
        options: [
          'Bệnh do gen trội trên NST X quy định',
          'Bệnh do gen lặn nằm trên NST thường quy định',
          'Bệnh chỉ di truyền theo dòng mẹ',
          'Không thể xác định trội hay lặn',
        ],
        correctIndex: 1,
        explanation: 'Bố mẹ bình thường sinh con bệnh → gen lặn; con gái bệnh nhưng bố bình thường → gen nằm trên NST thường.',
      },
      {
        question: 'Khi làm câu lý thuyết Sinh học dạng "Có bao nhiêu phát biểu đúng?", thao tác nào giúp giảm sai sót nhất?',
        options: [
          'Đọc lướt một lần rồi chọn con số ở giữa',
          'Ghi rõ Đ/S cho từng phát biểu, gạch chân các từ khóa đối tượng (nhân sơ/nhân thực, đơn bội/lưỡng bội)',
          'Chỉ đọc hai phát biểu đầu tiên',
          'Không cần để ý đến điều kiện ngoại cảnh',
        ],
        correctIndex: 1,
        explanation: 'Đề Sinh học thường đổi một từ khóa nhỏ như "nhân sơ" thành "nhân thực" để tạo bẫy lý thuyết.',
      },
    ],
  },
  'Ôn thi': {
    keyPoints: (topic, kw) => [
      `Xây dựng kế hoạch thực thi rõ ràng, đo lường được cho chủ đề "${topic}".`,
      'Kết hợp phương pháp Pomodoro (25/5 hoặc 50/10) với Active Recall (chủ động gợi nhớ) và Spaced Repetition (lặp lại ngắt quãng).',
      kw.length
        ? `Nguyên tắc cốt lõi cần áp dụng ngay: ${kw.join(', ')}.`
        : 'Ưu tiên giải đề bám sát cấu trúc thật và phân tích lỗi sai ngay trong ngày.',
      'Giữ nhịp sinh học ổn định (ngủ đủ 7 tiếng, không học nhồi xuyên đêm trước ngày thi) để tối ưu trí nhớ dài hạn.',
    ],
    memoryHacks: (_topic, kw) => [
      'Quy tắc **3 vòng làm đề**: Vòng 1 quét sạch câu dễ 100% chắc chắn → Vòng 2 xử lý câu vận dụng trung bình → Vòng 3 dồn lực cho câu phân loại 8.5+.',
      'Nguyên tắc **1-3-7-14**: Ôn lại kiến thức mới sau 1 ngày, 3 ngày, 7 ngày và 14 ngày để chuyển hẳn vào trí nhớ dài hạn.',
      kw[0]
        ? `Áp dụng thử "${kw[0]}" ngay trong 3 buổi học tuần này và ghi nhận hiệu suất bằng đồng hồ tập trung.`
        : 'Cuối mỗi buổi học dành 5 phút đóng sách lại và viết ra 3 ý quan trọng nhất vừa học (Active Recall).',
    ],
    commonTraps: () => [
      'Học thụ động (chỉ đọc lại vở, tô màu đẹp mà không tự giải bài hoặc tự kiểm tra lại).',
      'Sa lầy quá 5 phút vào một câu khó trong phòng thi khiến mất thời gian cho 4–5 câu dễ phía sau.',
      'Lập thời khóa biểu quá dày đặc không có khoảng nghỉ, dẫn tới kiệt sức và bỏ lịch sau 3 ngày.',
    ],
    sectionBody: (topic, grade, kw) => `### 1. Vì sao phương pháp này quyết định điểm số (${grade})?
Trong giai đoạn nước rút, học nhiều giờ hơn chưa chắc hiệu quả bằng **học đúng phương pháp và quản trị năng lượng thông minh**. Bài hướng dẫn về **${topic}** giúp bạn biến mỗi giờ ngồi vào bàn học thành điểm số thực chất${kw.length ? ` thông qua: **${kw.join('**, **')}**` : ''}.

### 2. Quy trình áp dụng thực tế trong tuần
1. **Chia nhỏ mục tiêu theo ca học 45–50 phút**: Mỗi ca chỉ tập trung 1 môn – 1 chuyên đề cụ thể (ví dụ: *15 câu Cực trị* thay vì ghi chung chung *Học Toán*).
2. **Tắt toàn bộ xao nhãng trong phiên Pomodoro**: Đặt điện thoại ra xa, chỉ mở đúng tài liệu và đồng hồ đếm ngược trên HocNhanh.
3. **Đo lường đầu ra bằng bài kiểm tra ngắn**: Kết thúc mỗi phiên bằng 3–5 câu trắc nghiệm tự chấm và ghi chép lại những lỗ hổng kiến thức.

### 3. Nguyên tắc vàng trước ngày thi
- Dành 20% thời gian mỗi tuần để ôn lại **Sổ tay lỗi sai** thay vì chỉ cày đề mới.
- Luyện ít nhất 1 đề thi thử bấm giờ giống khung giờ thi thật mỗi cuối tuần để rèn tâm lý vững vàng.`,
    quiz: (topic) => [
      {
        question: `Khi áp dụng phương pháp trong bài "${topic}", cách học nào giúp nhớ kiến thức lâu gấp nhiều lần so với chỉ đọc lại vở?`,
        options: [
          'Đọc thụ động sách giáo khoa 5 lần liên tiếp trong một buổi',
          'Kết hợp Active Recall (tự gợi nhớ/làm bài kiểm tra) và Spaced Repetition (ôn lặp lại ngắt quãng)',
          'Chép lại toàn bộ sách giáo khoa vào vở mới',
          'Học thức trắng đêm trước ngày thi',
        ],
        correctIndex: 1,
        explanation: 'Chủ động truy xuất thông tin từ não bộ (Active Recall) và ôn lại theo chu kỳ 1-3-7-14 ngày là kỹ thuật ghi nhớ hiệu quả nhất.',
      },
      {
        question: 'Trong phòng thi trắc nghiệm THPTQG, chiến thuật xử lý khi gặp một câu quá khó mất hơn 2 phút chưa ra hướng là gì?',
        options: [
          'Cố gắng giải bằng được câu đó dù tốn 15 phút',
          'Đánh dấu lại để sang Vòng 2/Vòng 3 quay lại sau, ưu tiên ăn trọn điểm tất cả câu dễ trước',
          'Bỏ trống hoàn toàn không tô bất kỳ đáp án nào khi nộp bài',
          'Nộp bài sớm',
        ],
        correctIndex: 1,
        explanation: 'Mọi câu hỏi có số điểm bằng nhau (0.2–0.25 điểm); sa lầy vào 1 câu khó sẽ làm mất điểm ở hàng loạt câu dễ phía sau.',
      },
      {
        question: 'Một mục tiêu cho ca học 50 phút nên được viết như thế nào để dễ hoàn thành nhất?',
        options: [
          'Càng chung chung càng tốt (ví dụ: "Học Toán")',
          'Cụ thể, đo lường được (ví dụ: "Nắm 4 công thức nguyên hàm & giải đúng 10/12 câu vận dụng")',
          'Nhồi nhét 4 môn học trong cùng 50 phút',
          'Không cần đặt mục tiêu trước khi ngồi vào bàn',
        ],
        correctIndex: 1,
        explanation: 'Mục tiêu cụ thể giúp não bộ tập trung cao độ, dễ đánh giá tiến độ và tạo cảm giác hoàn thành tích cực.',
      },
    ],
  },
};

export function composeInternalArticle(topicItem: {
  subject: SubjectName;
  grade: GradeLevel;
  topic: string;
  keywords: string;
  style: AutoTopicItem['style'];
}): StudyArticleItem {
  const bank = SUBJECT_BANKS[topicItem.subject] || SUBJECT_BANKS['Ôn thi'];
  const keywords = topicItem.keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  const stylePrefixMap: Record<AutoTopicItem['style'], string> = {
    quick_summary: 'Tóm tắt siêu tốc: ',
    memory_hacks: 'Mẹo nhớ & Giải nhanh: ',
    exam_strategy: 'Chiến lược ăn điểm THPTQG: ',
    deep_guide: 'Hướng dẫn chuyên sâu: ',
  };
  const prefix = stylePrefixMap[topicItem.style] || '';
  const cleanTitle = topicItem.topic.toLowerCase().startsWith(prefix.trim().toLowerCase().slice(0, 8))
    ? topicItem.topic
    : `${prefix}${topicItem.topic}`;

  return {
    id: `auto-art-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: cleanTitle,
    subject: topicItem.subject,
    grade: topicItem.grade,
    summary: `Bài ôn tập trọng tâm môn ${topicItem.subject} (${topicItem.grade}) về "${topicItem.topic}" — gồm kiến thức cốt lõi, mẹo giải nhanh, bẫy phòng thi và 3 câu tự kiểm tra.`,
    readMinutes: topicItem.style === 'quick_summary' ? 4 : topicItem.style === 'deep_guide' ? 7 : 5,
    keyPoints: bank.keyPoints(topicItem.topic, keywords),
    memoryHacks: bank.memoryHacks(topicItem.topic, keywords),
    commonTraps: bank.commonTraps(topicItem.topic),
    markdownContent: bank.sectionBody(topicItem.topic, topicItem.grade, keywords),
    quickQuiz: bank.quiz(topicItem.topic),
    source: 'auto_cms',
    scheduleSlotLabel: 'Biên soạn tự động (Nội bộ 0đ)',
    createdAt: new Date().toISOString().slice(0, 10),
    showOnHome: true,
    order: 0,
  };
}

function extractCitations(steps: unknown): Array<{ title?: string; url: string }> {
  const seen = new Set<string>();
  const links: Array<{ title?: string; url: string }> = [];

  const collectFromNode = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) collectFromNode(item);
      return;
    }
    const rec = node as Record<string, unknown>;
    if (rec.type === 'url_citation' && typeof rec.url === 'string') {
      const cleanUrl = rec.url.trim();
      if ((cleanUrl.startsWith('https://') || cleanUrl.startsWith('http://')) && !seen.has(cleanUrl)) {
        seen.add(cleanUrl);
        links.push({ title: typeof rec.title === 'string' ? rec.title.trim() : undefined, url: cleanUrl });
      }
      return;
    }
    if (Array.isArray(rec.annotations)) collectFromNode(rec.annotations);
    if (Array.isArray(rec.content)) collectFromNode(rec.content);
    if (Array.isArray(rec.outputs)) collectFromNode(rec.outputs);
  };

  collectFromNode(steps);
  return links.slice(0, 6);
}

export async function composeGeminiArticle(
  ai: GoogleGenAI,
  topicItem: {
    subject: SubjectName;
    grade: GradeLevel;
    topic: string;
    keywords: string;
    style: AutoTopicItem['style'];
  },
  enableWebResearch: boolean,
): Promise<StudyArticleItem> {
  let researchNotes = '';
  let sourceLinks: Array<{ title?: string; url: string }> = [];

  if (enableWebResearch) {
    const searchPrompt = [
      `Hãy tìm kiếm và tổng hợp ngắn gọn các kiến thức chuẩn xác nhất theo chương trình GDPT mới và đề thi THPT Quốc Gia Việt Nam về chủ đề:`,
      `Môn: ${topicItem.subject} (${topicItem.grade})`,
      `Chủ đề: ${topicItem.topic}`,
      topicItem.keywords ? `Từ khóa trọng tâm: ${topicItem.keywords}` : '',
      'Liệt kê công thức/quy tắc cốt lõi, các dạng bài hay gặp trong đề thi Đại học gần đây và những lỗi học sinh hay mắc.',
    ]
      .filter(Boolean)
      .join('\n');

    const researchInteraction = await ai.interactions.create({
      model: MODEL_NAME,
      input: searchPrompt,
      tools: [{ type: 'google_search' }],
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    researchNotes = (researchInteraction.output_text || '').trim().slice(0, 3500);
    sourceLinks = extractCitations(researchInteraction.steps);
  }

  const styleDescriptions: Record<AutoTopicItem['style'], string> = {
    quick_summary: 'Tóm tắt siêu tốc 5 phút, cô đọng công thức và ý chính để ôn nhanh.',
    memory_hacks: 'Mẹo ghi nhớ, câu thần chú dễ thuộc, kỹ thuật bấm máy/giải nhanh và bẫy hay sai.',
    exam_strategy: 'Chiến lược ăn điểm THPTQG, ví dụ minh họa chuẩn cấu trúc đề Đại học và cách phân bổ thời gian.',
    deep_guide: 'Hướng dẫn chuyên sâu, hiểu bản chất gốc rễ và bài tập vận dụng 8.5–9+.',
  };

  const composePrompt = [
    `Hãy biên soạn một bài viết học tập chất lượng cao cho website HocNhanh dành cho học sinh THPT Việt Nam (${topicItem.grade}).`,
    `Môn học: ${topicItem.subject}`,
    `Chủ đề: ${topicItem.topic}`,
    topicItem.keywords ? `Từ khóa cần lồng ghép tự nhiên: ${topicItem.keywords}` : '',
    `Phong cách bài viết: ${styleDescriptions[topicItem.style] || styleDescriptions.memory_hacks}`,
    researchNotes
      ? `\nTài liệu tham khảo vừa tìm kiếm được (hãy chọn lọc thông tin chuẩn xác nhất để biên soạn lại bằng văn phong tự nhiên, dễ hiểu):\n${researchNotes}`
      : '',
    '\nYêu cầu bắt buộc: Tiếng Việt chuẩn xác, Markdown rõ ràng (### tiêu đề, danh sách gạch đầu dòng, công thức sáng rõ), có đủ keyPoints, memoryHacks, commonTraps và đúng 3 câu trắc nghiệm tự kiểm tra kèm lời giải ngắn.',
  ]
    .filter(Boolean)
    .join('\n');

  const interaction = await ai.interactions.create({
    model: MODEL_NAME,
    input: composePrompt,
    system_instruction:
      'Bạn là tổng biên tập học thuật của HocNhanh chuyên soạn bài mẹo học cấp 3 và ôn thi THPTQG Việt Nam. Luôn trả về JSON hợp lệ đúng schema.',
    generation_config: { thinking_level: 'low' },
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          readMinutes: { type: 'integer' },
          keyPoints: { type: 'array', items: { type: 'string' } },
          memoryHacks: { type: 'array', items: { type: 'string' } },
          commonTraps: { type: 'array', items: { type: 'string' } },
          markdownContent: { type: 'string' },
          quickQuiz: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: [
          'title',
          'summary',
          'readMinutes',
          'keyPoints',
          'memoryHacks',
          'commonTraps',
          'markdownContent',
          'quickQuiz',
        ],
      },
    },
  });

  const rawJson = interaction.output_text?.trim();
  if (!rawJson) {
    throw new Error('Gemini không trả về nội dung bài viết.');
  }

  const parsed = JSON.parse(rawJson) as {
    title: string;
    summary: string;
    readMinutes: number;
    keyPoints: string[];
    memoryHacks: string[];
    commonTraps: string[];
    markdownContent: string;
    quickQuiz: QuizQuestion[];
  };

  return {
    id: `auto-art-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: parsed.title || topicItem.topic,
    subject: topicItem.subject,
    grade: topicItem.grade,
    summary: parsed.summary || '',
    readMinutes: parsed.readMinutes || 5,
    keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
    memoryHacks: Array.isArray(parsed.memoryHacks) ? parsed.memoryHacks : [],
    commonTraps: Array.isArray(parsed.commonTraps) ? parsed.commonTraps : [],
    markdownContent: parsed.markdownContent || '',
    quickQuiz: Array.isArray(parsed.quickQuiz) ? parsed.quickQuiz : [],
    source: 'auto_cms',
    scheduleSlotLabel: enableWebResearch ? 'AI Tự tìm & Biên soạn' : 'AI Tự động biên soạn',
    sourceLinks: sourceLinks.length > 0 ? sourceLinks : undefined,
    createdAt: new Date().toISOString().slice(0, 10),
    showOnHome: true,
    order: 0,
  };
}

export async function publishDraftToCms(
  draft: AutoArticleDraft,
  showOnHome: boolean,
): Promise<CmsData> {
  const cms = await storage.getCms();
  const articleToPublish: StudyArticleItem = {
    ...draft.article,
    source: 'auto_cms',
    showOnHome,
  };

  const existingIdx = cms.tips.findIndex((t) => t.id === articleToPublish.id);
  let nextTips: StudyArticleItem[];
  if (existingIdx >= 0) {
    nextTips = cms.tips.map((t, idx) => (idx === existingIdx ? { ...articleToPublish, order: t.order } : t));
  } else {
    nextTips = [articleToPublish, ...cms.tips].map((t, idx) => ({ ...t, order: idx + 1 }));
  }

  return storage.saveCms({ ...cms, tips: nextTips });
}

export async function removeArticleFromCms(articleId: string): Promise<CmsData> {
  const cms = await storage.getCms();
  const filtered = cms.tips
    .filter((t) => t.id !== articleId)
    .map((t, idx) => ({ ...t, order: idx + 1 }));
  return storage.saveCms({ ...cms, tips: filtered });
}

function buildAdminReviewEmailHtml(
  draft: AutoArticleDraft,
  baseUrl: string,
  escapeHtml: (v: string) => string,
): string {
  const adminUrl = `${baseUrl.replace(/\/+$/, '')}/admin`;
  const engineLabel =
    draft.engineUsed === 'gemini_free'
      ? 'Gemini AI Free (Google)'
      : 'Chương trình nội bộ tự động (0đ)';

  const statusNotice =
    draft.status === 'published'
      ? '<p style="color:#047857;font-weight:bold;">Bài viết đã được ĐĂNG NGAY lên website HocNhanh.</p>'
      : draft.autoPublishAt
        ? `<p style="color:#b45309;font-weight:bold;">Bài viết đang ở trạng thái CHỜ DUYỆT và sẽ TỰ ĐỘNG ĐĂNG vào lúc: ${escapeHtml(
            new Date(draft.autoPublishAt).toLocaleString('vi-VN'),
          )}. Nếu muốn chỉnh sửa hoặc hủy đăng, vui lòng vào trang quản trị trước thời điểm này.</p>`
        : '<p style="color:#1d4ed8;font-weight:bold;">Bài viết đang ở trạng thái CHỜ ADMIN DUYỆT TAY (chưa tự động đăng).</p>';

  const keyPointsHtml = draft.article.keyPoints
    .slice(0, 4)
    .map((kp) => `<li>${escapeHtml(kp)}</li>`)
    .join('');

  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;line-height:1.6;">
      <h2 style="color:#059669;margin-bottom:8px;">[HocNhanh] Bài viết tự động mới cần xem duyệt</h2>
      ${statusNotice}
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;">
        <p style="margin:0 0 6px;font-size:13px;color:#475569;">
          <strong>Môn:</strong> ${escapeHtml(draft.article.subject)} ·
          <strong>Khối:</strong> ${escapeHtml(draft.article.grade)} ·
          <strong>Công cụ:</strong> ${escapeHtml(engineLabel)}
        </p>
        <h3 style="margin:4px 0 8px;color:#0f172a;">${escapeHtml(draft.article.title)}</h3>
        <p style="margin:0 0 10px;color:#334155;">${escapeHtml(draft.article.summary)}</p>
        ${keyPointsHtml ? `<p style="margin:8px 0 4px;font-weight:bold;font-size:13px;">Ý chính bài viết:</p><ul style="margin:0;padding-left:20px;font-size:13px;">${keyPointsHtml}</ul>` : ''}
      </div>
      <p>
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:8px;">
          Mở trang Quản trị (/admin) để Duyệt / Sửa / Hủy bài
        </a>
      </p>
      <p style="font-size:12px;color:#64748b;margin-top:16px;">Email được gửi tự động từ hệ thống Lịch tạo &amp; đăng bài HocNhanh CMS.</p>
    </div>
  `;
}

export async function runAutoPublishCycle(
  deps: AutoPublisherDeps,
  options?: {
    manual?: boolean;
    baseUrl?: string;
    customTopic?: {
      subject: SubjectName;
      grade: GradeLevel;
      topic: string;
      keywords?: string;
      style?: AutoTopicItem['style'];
    };
  },
): Promise<{ state: AutoPublisherState; draft: AutoArticleDraft; cms?: CmsData }> {
  const state = await storage.getAutoPublisherState();
  const cfg = state.config;

  let chosenTopic: {
    id?: string;
    subject: SubjectName;
    grade: GradeLevel;
    topic: string;
    keywords: string;
    style: AutoTopicItem['style'];
  } | null = null;

  if (options?.customTopic?.topic?.trim()) {
    chosenTopic = {
      subject: options.customTopic.subject,
      grade: options.customTopic.grade,
      topic: options.customTopic.topic.trim(),
      keywords: (options.customTopic.keywords || '').trim(),
      style: options.customTopic.style || 'memory_hacks',
    };
  } else {
    const nextQueued = state.topicQueue.find((t) => t.status === 'queued');
    if (nextQueued) {
      chosenTopic = nextQueued;
    } else if (cfg.autoCycleBuiltInTopics) {
      const usedTitles = new Set(state.drafts.map((d) => d.article.title.toLowerCase()));
      const unused =
        BUILTIN_THPT_TOPICS.find(
          (bt) => !Array.from(usedTitles).some((u) => u.includes(bt.topic.toLowerCase().slice(0, 24))),
        ) || BUILTIN_THPT_TOPICS[state.drafts.length % BUILTIN_THPT_TOPICS.length];
      chosenTopic = unused;
    }
  }

  if (!chosenTopic) {
    const msg = 'Hàng đợi chủ đề gợi ý đã hết và tùy chọn tự xoay vòng kho chủ đề THPTQG đang tắt.';
    appendLog(state, 'error', msg);
    await storage.saveAutoPublisherState(state);
    throw new Error(msg);
  }

  let article: StudyArticleItem;
  try {
    if (cfg.engine === 'gemini_free') {
      const ai = deps.getAiClient();
      article = await composeGeminiArticle(ai, chosenTopic, cfg.enableWebResearch);
    } else {
      article = composeInternalArticle(chosenTopic);
    }
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    appendLog(
      state,
      'error',
      `Tạo bài thất bại (${cfg.engine === 'gemini_free' ? 'Gemini AI' : 'Nội bộ'}) cho "${chosenTopic.topic}": ${rawMsg}`,
    );
    if (cfg.enabled) {
      state.config.nextRunAt = computeNextRunAt(cfg.frequency, cfg.publishTime, new Date(), true);
    }
    await storage.saveAutoPublisherState(state);
    throw err;
  }

  const now = new Date();
  const leadHours = Math.max(1, Math.min(168, Number(cfg.reviewLeadHours) || 6));
  const draft: AutoArticleDraft = {
    id: `draft-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    topicId: chosenTopic.id,
    engineUsed: cfg.engine,
    status: cfg.publishMode === 'instant_publish' ? 'published' : 'pending_review',
    createdAt: now.toISOString(),
    autoPublishAt:
      cfg.publishMode === 'review_then_auto_publish'
        ? new Date(now.getTime() + leadHours * 3600_000).toISOString()
        : undefined,
    publishedAt: cfg.publishMode === 'instant_publish' ? now.toISOString() : undefined,
    emailNotified: false,
    article,
  };

  let updatedCms: CmsData | undefined;
  if (draft.status === 'published') {
    updatedCms = await publishDraftToCms(draft, cfg.showPublishedOnHome);
  }

  // Mark topic as done if it came from queue
  if (chosenTopic.id) {
    state.topicQueue = state.topicQueue.map((t) =>
      t.id === chosenTopic!.id ? { ...t, status: 'done' } : t,
    );
  }

  // Send admin review/notification email if enabled
  if (cfg.notifyAdminEmail) {
    try {
      const emailCfg = await storage.getEmailConfig();
      const adminProfile = await storage.getAdminProfile();
      const recipients = emailCfg.notifyEmails
        ? emailCfg.notifyEmails.split(',')
        : adminProfile.email
          ? [adminProfile.email]
          : [];
      const baseUrl = options?.baseUrl || deps.getDefaultBaseUrl();
      const subjectLine =
        draft.status === 'published'
          ? `[HocNhanh] Đã tự động đăng bài mới: ${draft.article.title}`
          : `[HocNhanh] Duyệt bài tự động trước khi đăng: ${draft.article.title}`;
      const htmlBody = buildAdminReviewEmailHtml(draft, baseUrl, deps.escapeHtml);
      const mailRes = await deps.sendMail(emailCfg, recipients, subjectLine, htmlBody);
      draft.emailNotified = mailRes.sent;
      draft.emailDetail = mailRes.detail;
    } catch (mailErr) {
      draft.emailNotified = false;
      draft.emailDetail = mailErr instanceof Error ? mailErr.message : 'Lỗi gửi email thông báo.';
    }
  }

  state.drafts = [draft, ...state.drafts].slice(0, 80);
  state.config.lastRunAt = now.toISOString();
  if (cfg.enabled) {
    state.config.nextRunAt = computeNextRunAt(cfg.frequency, cfg.publishTime, now, true);
  }

  const modeNote =
    draft.status === 'published'
      ? 'đã đăng ngay lên website'
      : draft.autoPublishAt
        ? `đang chờ duyệt (tự đăng sau ${leadHours}h)`
        : 'đang chờ Admin duyệt tay';
  const mailNote = cfg.notifyAdminEmail
    ? draft.emailNotified
      ? ' · Đã gửi email báo Admin'
      : ` · Chưa gửi được mail (${draft.emailDetail || 'chưa cấu hình Email/SMTP'})`
    : '';
  appendLog(
    state,
    'success',
    `${options?.manual ? '[Chạy thủ công] ' : '[Theo lịch] '}Đã tạo bài "${draft.article.title}" (${
      draft.engineUsed === 'gemini_free' ? 'Gemini AI' : 'Nội bộ 0đ'
    }) — ${modeNote}${mailNote}.`,
  );

  await storage.saveAutoPublisherState(state);
  return { state, draft, cms: updatedCms };
}

let isTicking = false;

export async function processDueAutoPublishes(deps: AutoPublisherDeps): Promise<void> {
  if (isTicking) return;
  isTicking = true;
  try {
    const state = await storage.getAutoPublisherState();
    const nowMs = Date.now();
    let changed = false;

    // 1. Auto-publish any pending_review drafts whose review window has elapsed
    for (const draft of state.drafts) {
      if (
        draft.status === 'pending_review' &&
        draft.autoPublishAt &&
        new Date(draft.autoPublishAt).getTime() <= nowMs
      ) {
        await publishDraftToCms(draft, state.config.showPublishedOnHome);
        draft.status = 'published';
        draft.publishedAt = new Date().toISOString();
        appendLog(
          state,
          'success',
          `[Tự động đăng] Hết thời gian chờ duyệt — đã xuất bản bài "${draft.article.title}" ra trang công khai.`,
        );
        changed = true;
      }
    }

    if (changed) {
      await storage.saveAutoPublisherState(state);
    }

    // 2. Trigger scheduled generation if enabled and due
    if (
      state.config.enabled &&
      state.config.nextRunAt &&
      new Date(state.config.nextRunAt).getTime() <= nowMs
    ) {
      await runAutoPublishCycle(deps, { manual: false });
    }
  } catch (err) {
    console.warn(
      '[HocNhanh AutoPublisher] Scheduler tick warning:',
      err instanceof Error ? err.message : String(err),
    );
  } finally {
    isTicking = false;
  }
}

let schedulerTimer: ReturnType<typeof setInterval> | null = null;

export function startAutoPublishScheduler(deps: AutoPublisherDeps): void {
  if (schedulerTimer) return;
  // Run initial due-check 15s after boot, then every 60s
  setTimeout(() => {
    void processDueAutoPublishes(deps);
  }, 15_000);
  schedulerTimer = setInterval(() => {
    void processDueAutoPublishes(deps);
  }, 60_000);
  console.log('[HocNhanh AutoPublisher] Background scheduler initialized (60s interval).');
}
