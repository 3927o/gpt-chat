"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Copy, ThumbsUp, ThumbsDown, RotateCcw } from 'lucide-react';
import { useWebRTC } from '@/hooks/useWebRTC';
import { TypingMessage } from './_components/TypingMessage';

export default function Home() {
  const { myId, status, messages, connect, sendMessage, clearChat } = useWebRTC();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 全局按键监听 (老板键: ESC)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearChat(); // 瞬间清空
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearChat]);

  const handleSubmit = () => {
    if (!input.trim()) return;

    // --- 隐形指令区 ---
    
    // 指令1: 连接对方 -> /connect xxxxx
    if (input.startsWith('/connect ')) {
      const targetId = input.split(' ')[1];
      connect(targetId);
      setInput(''); 
      return;
    }

    // 指令2: 获取我的ID -> /id
    if (input === '/id') {
      navigator.clipboard.writeText(myId);
      alert('ID copied to clipboard (Shh!)'); // 实际使用时建议去掉alert，直接静默复制
      setInput('');
      return;
    }

    // ----------------
    
    sendMessage(input);
    setInput('');
  };

  return (
    <div className="flex h-screen bg-gpt-main text-gpt-text font-sans overflow-hidden">
      
      {/* 侧边栏 (纯伪装) */}
      <div className="w-[260px] bg-gpt-sidebar hidden md:flex flex-col p-3 border-r border-white/5">
        <div className="flex items-center gap-2 px-3 py-3 hover:bg-[#212121] rounded-lg cursor-pointer transition-colors border border-white/20 mb-4">
          <span className="text-sm font-medium">+ New chat</span>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="text-xs font-semibold text-gray-500 px-3 mb-2">Today</div>
          {/* 假的聊天记录，用来忽悠人 */}
          {['Refactoring Auth Middleware', 'Docker Container Fix', 'SQL Optimization Query', 'Next.js App Router'].map((item, i) => (
            <div key={i} className="px-3 py-2 text-sm text-gray-300 hover:bg-[#212121] rounded-lg cursor-pointer truncate">
              {item}
            </div>
          ))}
        </div>

        {/* 底部用户信息 */}
        <div className="mt-auto pt-3 border-t border-white/10 px-2 flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-purple-600 flex items-center justify-center text-xs font-bold">U</div>
          <div className="text-sm font-medium">User</div>
        </div>
      </div>

      {/* 主聊天区 */}
      <div className="flex-1 flex flex-col relative h-full">
        
        {/* 顶部栏 */}
        <div className="h-14 flex items-center justify-between px-4 sticky top-0 bg-gpt-main z-10">
          <div className="flex items-center gap-2 text-lg font-semibold text-gray-200">
            ChatGPT <span className="text-gray-500 text-lg font-normal">4o</span>
          </div>
          {/* 只有你自己知道这个小点代表连接状态: 绿色=已连接 */}
          <div className={`w-2 h-2 rounded-full ${status === 'Connected' ? 'bg-green-500' : 'bg-red-500/20'}`} title={status}></div>
        </div>

        {/* 消息滚动区 */}
        <div className="flex-1 overflow-y-auto scroll-smooth" ref={scrollRef}>
          <div className="flex flex-col items-center w-full pb-40 pt-4">
            
            {/* 如果没有消息，显示默认Logo */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center mt-[20vh] opacity-50">
                <div className="w-12 h-12 bg-white rounded-full mb-4 flex items-center justify-center">
                    <div className="w-8 h-8 bg-black rounded-full" />
                </div>
                <h2 className="text-2xl font-semibold">How can I help you today?</h2>
              </div>
            )}

            {/* 消息列表 */}
            {messages.map((msg, idx) => (
              <div key={msg.id} className="w-full border-b border-black/5 dark:border-white/5 py-8">
                <div className="max-w-3xl mx-auto flex gap-4 px-4 md:px-0">
                  {/* 头像区 */}
                  <div className="flex-shrink-0 flex flex-col relative items-end">
                    {msg.role === 'user' ? (
                      <div className="w-8 h-8 bg-gray-600 rounded-sm flex items-center justify-center">
                        <User size={18} />
                      </div>
                    ) : (
                      // 这里的 Logo 是关键伪装点
                      <div className="w-8 h-8 bg-[#19c37d] rounded-sm flex items-center justify-center">
                         <svg width="20" height="20" viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
                            <path d="M37.5324 16.8707C37.9808 15.5241 38.1363 14.0974 37.9886 12.6859C37.8409 11.2744 37.3936 9.91076 36.676 8.68622C35.6126 6.83404 33.9882 5.3676 32.0373 4.4985C30.0864 3.62941 27.9098 3.40259 25.8215 3.85078C24.8796 2.7893 23.7219 1.94125 22.4257 1.36341C21.1295 0.785575 19.7249 0.491269 18.3058 0.50019C16.1708 0.495044 14.0879 1.16363 12.3551 2.40911C10.6222 3.65459 9.32809 5.4126 8.65834 7.42823C7.26484 7.82601 5.96803 8.54471 4.87265 9.52552C3.77727 10.5063 2.91266 11.7218 2.34914 13.0745C1.28585 14.9267 0.787948 17.0396 0.927236 19.1678C1.06652 21.2961 1.83685 23.3283 3.12946 25.0688C4.07128 26.1303 5.22899 26.9783 6.52522 27.5562C7.82145 28.134 9.22607 28.4283 10.6451 28.4194C12.7801 28.4246 14.8631 27.756 16.5959 26.5105C18.3287 25.265 19.6228 23.507 20.2926 21.4914C21.6861 21.0936 22.9829 20.3749 24.0783 19.3941C25.1737 18.4132 26.0383 17.1978 26.6018 15.8451C27.6651 13.9928 28.163 11.8799 28.0237 9.75171C27.8844 7.62349 27.1141 5.59128 25.8215 3.85078V3.85078ZM20.3537 19.1678C19.9537 19.1678 19.5537 19.0678 19.1537 18.8678L10.3537 13.7678C9.55373 13.3678 9.15373 12.3678 9.55373 11.5678C9.95373 10.7678 10.9537 10.3678 11.7537 10.7678L19.8537 15.4678L27.9537 10.7678C28.7537 10.3678 29.7537 10.7678 30.1537 11.5678C30.5537 12.3678 30.1537 13.3678 29.3537 13.7678L20.3537 18.9678V19.1678Z" fill="white"/>
                         </svg>
                      </div>
                    )}
                  </div>

                  {/* 文本区 */}
                  <div className="relative flex-1 overflow-hidden">
                    <div className="font-semibold text-sm mb-1 opacity-90">
                      {msg.role === 'user' ? 'You' : 'ChatGPT'}
                    </div>
                    
                    {msg.role === 'assistant' ? (
                       <TypingMessage content={msg.content} isLast={idx === messages.length - 1} />
                    ) : (
                       <div className="whitespace-pre-wrap leading-7 text-gpt-text">{msg.content}</div>
                    )}

                    {/* 底部伪装工具栏 (AI 消息专有) */}
                    {msg.role === 'assistant' && (
                      <div className="flex gap-2 mt-2 text-gray-500 pt-1">
                        <Copy size={16} className="cursor-pointer hover:text-gray-300"/>
                        <RotateCcw size={16} className="cursor-pointer hover:text-gray-300"/>
                        <ThumbsUp size={16} className="cursor-pointer hover:text-gray-300"/>
                        <ThumbsDown size={16} className="cursor-pointer hover:text-gray-300"/>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 底部输入框容器 */}
        <div className="w-full bg-gpt-main pt-2 pb-6 px-4">
          <div className="max-w-3xl mx-auto relative">
             <div className="relative flex flex-col w-full p-3 bg-gpt-input rounded-[26px] border border-gray-600/50 focus-within:border-gray-500/80 shadow-lg">
                <textarea 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  className="w-full max-h-[200px] bg-transparent border-0 focus:ring-0 resize-none text-gpt-text placeholder-gray-400 pl-1"
                  placeholder="Message ChatGPT"
                  rows={1}
                  style={{ minHeight: '24px' }}
                />
                <div className="flex justify-between items-center mt-2">
                   <div className="text-xs text-gray-400 p-1 bg-transparent rounded hover:bg-white/10 cursor-pointer">
                      {/* 假装有个附件按钮 */}
                   </div>
                   <button 
                     onClick={handleSubmit}
                     disabled={!input.trim()}
                     className={`p-1.5 rounded-lg transition-colors ${input.trim() ? 'bg-white text-black' : 'bg-[#4a4a4a] text-[#2f2f2f]'}`}
                   >
                     <Send size={16} />
                   </button>
                </div>
             </div>
             <div className="text-center text-xs text-gray-500 mt-2 select-none">
                ChatGPT can make mistakes. Check important info.
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}