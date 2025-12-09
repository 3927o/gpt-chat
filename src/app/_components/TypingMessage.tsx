"use client";
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface TypingMessageProps {
  content: string;
  isLast: boolean;
}

export const TypingMessage: React.FC<TypingMessageProps> = ({ content, isLast }) => {
  const [displayedContent, setDisplayedContent] = useState("");
  
  useEffect(() => {
    // 如果不是最后一条消息，直接显示全部（历史记录无需动画）
    if (!isLast) {
      setDisplayedContent(content);
      return;
    }

    // 如果是最后一条，且内容还没显示完，开始打字动画
    let currentIndex = 0;
    const intervalId = setInterval(() => {
      if (currentIndex < content.length) {
        setDisplayedContent(content.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        clearInterval(intervalId);
      }
    }, 20); // 20ms/字，模仿 GPT-4 速度

    return () => clearInterval(intervalId);
  }, [content, isLast]);

  return (
    <div className="prose prose-invert max-w-none text-gpt-text leading-7">
      <ReactMarkdown>{displayedContent}</ReactMarkdown>
      {/* 只有在打字且未完成时显示光标 */}
      {isLast && displayedContent.length < content.length && (
        <span className="inline-block w-2 h-5 ml-1 align-middle bg-gpt-secondary animate-blink" />
      )}
    </div>
  );
};