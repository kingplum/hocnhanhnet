import { Bot, ImagePlus, Loader2, Send, Trash2, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ChatMessage } from '../types/hocnhanh.ts';

interface AiTutorViewProps {
  messages: ChatMessage[];
  onUpdateMessages: (next: ChatMessage[]) => void;
  pendingPrompt?: { prompt: string; subject: string } | null;
  onConsumePendingPrompt?: () => void;
  compact?: boolean;
}

const TUTOR_SUBJECTS = [
  'Tổng hợp THPT',
  'Toán học',
  'Vật lý',
  'Hóa học',
  'Ngữ văn',
  'Tiếng Anh',
  'Sinh học',
];

const QUICK_STARTERS = [
  { label: 'Giải đạo hàm & cực trị hàm hợp', subject: 'Toán học', text: 'Hướng dẫn mình cách tìm cực trị hàm hợp y = f(x² - 2x) siêu nhanh cho đề thi THPTQG.' },
  { label: 'Mẹo giải nhanh mạch điện RLC', subject: 'Vật lý', text: 'Cho mình tóm tắt mẹo giải nhanh bài toán cộng hưởng và cực trị công suất mạch RLC.' },
  { label: 'Cân bằng & bảo toàn electron Hóa 12', subject: 'Hóa học', text: 'Giải thích phương pháp bảo toàn electron khi cho hỗn hợp Fe và Cu tác dụng với HNO3.' },
  { label: 'Lập dàn ý Nghị luận xã hội 200 chữ', subject: 'Ngữ văn', text: 'Hướng dẫn công thức viết đoạn văn Nghị luận xã hội 200 chữ đạt điểm tối đa về chủ đề quản lý thời gian.' },
];

export function AiTutorView({
  messages,
  onUpdateMessages,
  pendingPrompt,
  onConsumePendingPrompt,
  compact = false,
}: AiTutorViewProps) {
  const [subject, setSubject] = useState('Tổng hợp THPT');
  const [mode, setMode] = useState<'step_by_step' | 'socratic_hint'>('step_by_step');
  const [input, setInput] = useState('');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, streaming]);

  useEffect(() => {
    if (pendingPrompt?.prompt) {
      setSubject(pendingPrompt.subject || 'Tổng hợp THPT');
      void sendMessage(pendingPrompt.prompt, pendingPrompt.subject || 'Tổng hợp THPT');
      onConsumePendingPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ảnh bài tập tối đa 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageBase64(reader.result);
        setImageMimeType(file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  async function sendMessage(overrideText?: string, overrideSubject?: string) {
    const textToSend = (overrideText ?? input).trim();
    const activeSub = overrideSubject ?? subject;
    if ((!textToSend && !imageBase64) || streaming) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: textToSend || 'Giải giúp mình bài tập trong ảnh đính kèm nhé!',
      imagePreview: imageBase64 || undefined,
      subject: activeSub,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    const assistantId = `msg-a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      subject: activeSub,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const attachedImg = imageBase64;
    const attachedMime = imageMimeType;
    setInput('');
    setImageBase64('');
    setStreaming(true);

    let workingMessages = [...messages, userMsg, placeholderAssistant];
    onUpdateMessages(workingMessages);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.content,
          history: historyPayload,
          subject: activeSub,
          mode,
          imageBase64: attachedImg || undefined,
          imageMimeType: attachedMime,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Không thể kết nối AI Gia Sư.');
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('Trình duyệt không hỗ trợ đọc luồng phản hồi.');

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;
          try {
            const parsed = JSON.parse(payloadStr) as { delta?: string; done?: boolean; error?: string };
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.delta) {
              accumulated += parsed.delta;
              workingMessages = workingMessages.map((m) =>
                m.id === assistantId ? { ...m, content: accumulated } : m,
              );
              onUpdateMessages(workingMessages);
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Có lỗi xảy ra khi trò chuyện với AI Gia Sư.';
      setErrorMsg(msg);
      onUpdateMessages(workingMessages.filter((m) => m.id !== assistantId || m.content.trim().length > 0));
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 flex flex-col overflow-hidden ${
        compact ? 'h-[70dvh]' : 'h-[calc(100dvh-160px)] min-h-[560px]'
      }`}
    >
      {/* Top Toolbar */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 notranslate" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">AI Gia Sư Giải Bài Tập 24/7</h2>
            <p className="text-[11px] text-slate-500">Hỗ trợ nhập đề bài hoặc tải ảnh chụp bài tập Toán, Lý, Hóa, Văn, Anh</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Chọn môn học"
            className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700"
          >
            {TUTOR_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center p-0.5 bg-slate-200/70 rounded-lg text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setMode('step_by_step')}
              className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                mode === 'step_by_step' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Giải chi tiết
            </button>
            <button
              type="button"
              onClick={() => setMode('socratic_hint')}
              className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                mode === 'socratic_hint' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Gợi ý tư duy
            </button>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateMessages([])}
              aria-label="Xóa lịch sử trò chuyện"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="w-4 h-4 notranslate" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        {messages.length === 0 ? (
          <div className="max-w-xl mx-auto py-8 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Bot className="w-7 h-7 notranslate" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Bạn đang vướng bài tập nào hôm nay?
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Gửi câu hỏi hoặc tải ảnh chụp đề bài — AI Gia Sư sẽ phân tích từng bước rõ ràng, chỉ ra công thức và mẹo làm nhanh.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {QUICK_STARTERS.map((st, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSubject(st.subject);
                    void sendMessage(st.text, st.subject);
                  }}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors"
                >
                  <div className="text-[11px] font-bold text-emerald-700 mb-0.5">{st.subject}</div>
                  <div className="text-xs font-semibold text-slate-800">{st.label}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 notranslate" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    isUser
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-50 border border-slate-200/80 text-slate-800'
                  }`}
                >
                  {msg.imagePreview && (
                    <img
                      src={msg.imagePreview}
                      alt="Ảnh bài tập đính kèm"
                      className="max-h-48 rounded-lg mb-2 border border-white/20"
                    />
                  )}
                  {isUser ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  ) : msg.content ? (
                    <div className="prose-hocnhanh text-sm">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin notranslate" />
                      <span>AI Gia Sư đang giải chi tiết...</span>
                    </div>
                  )}
                  <div
                    className={`mt-1.5 text-[10px] tabular-nums ${
                      isUser ? 'text-emerald-100 text-right' : 'text-slate-400'
                    }`}
                  >
                    {msg.subject ? `${msg.subject} · ` : ''}
                    {msg.timestamp}
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 notranslate" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {errorMsg && (
        <div className="mx-5 mb-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="p-4 border-t border-slate-100 bg-white shrink-0 space-y-2.5"
      >
        {imageBase64 && (
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
            <img src={imageBase64} alt="Xem trước ảnh đề bài" className="h-12 w-12 object-cover rounded-lg" />
            <span className="text-xs font-semibold text-emerald-900">Đã đính kèm ảnh bài tập</span>
            <button
              type="button"
              onClick={() => setImageBase64('')}
              aria-label="Xóa ảnh đính kèm"
              className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100"
            >
              <X className="w-4 h-4 notranslate" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Tải ảnh đề bài lên"
            aria-label="Tải ảnh bài tập"
            className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors shrink-0"
          >
            <ImagePlus className="w-5 h-5 notranslate" />
          </button>

          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder="Nhập câu hỏi bài tập cấp 3 hoặc dán đề bài vào đây..."
            className="flex-1 resize-none px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500 max-h-32"
          />

          <button
            type="submit"
            disabled={streaming || (!input.trim() && !imageBase64)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {streaming ? <Loader2 className="w-4 h-4 animate-spin notranslate" /> : <Send className="w-4 h-4 notranslate" />}
            <span>Gửi</span>
          </button>
        </div>
      </form>
    </div>
  );
}
