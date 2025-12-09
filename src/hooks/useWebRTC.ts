"use client";
import { useEffect, useRef, useState } from 'react';
import type Peer from 'peerjs';
import type { DataConnection } from 'peerjs';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};

export function useWebRTC() {
  const [myId, setMyId] = useState<string>('');
  // 增加 'Connecting' 状态
  const [status, setStatus] = useState<string>('Initializing...');
  const [messages, setMessages] = useState<Message[]>([]);
  
  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);

  useEffect(() => {
    let peerInstance: Peer;

    const initPeer = async () => {
      // 动态引入 peerjs
      const { default: Peer } = await import('peerjs');
      
      // 创建 Peer 实例
      peerInstance = new Peer();
      
      peerInstance.on('open', (id) => {
        console.log('✅ My Peer ID:', id);
        setMyId(id);
        setStatus('Ready');
      });

      // 监听被动连接（别人连我）
      peerInstance.on('connection', (conn) => {
        console.log('🔗 Incoming connection from:', conn.peer);
        handleConnection(conn);
      });

      peerInstance.on('error', (err) => {
        console.error('❌ Peer Error:', err);
        setStatus('Error: ' + err.type);
      });

      peerRef.current = peerInstance;
    };

    initPeer();

    // 清理函数
    return () => {
      if (peerInstance) {
        peerInstance.destroy();
      }
    };
  }, []);

  // 处理连接逻辑
  const handleConnection = (conn: DataConnection) => {
    // 关闭之前的连接（如果存在）
    if (connRef.current) {
      connRef.current.close();
    }
    
    connRef.current = conn;
    
    conn.on('open', () => {
      console.log('🤝 Connection Established!');
      setStatus('Connected');
      // 可以发送一条握手消息（可选）
    });

    conn.on('data', (data: any) => {
      console.log('📩 Received data:', data);
      const newMsg: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data as string,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, newMsg]);
    });

    conn.on('close', () => {
      console.log('💔 Connection Closed');
      setStatus('Disconnected');
      connRef.current = null;
    });
    
    conn.on('error', (err) => {
      console.error('Connection Error:', err);
    });
  };

  // 主动连接别人
  const connect = (peerId: string) => {
    if (!peerRef.current) return;
    console.log('🚀 Attempting to connect to:', peerId);
    setStatus('Connecting...');
    
    const conn = peerRef.current.connect(peerId);
    handleConnection(conn);
  };

  const sendMessage = (content: string) => {
    if (connRef.current && connRef.current.open) {
      console.log('📤 Sending:', content);
      connRef.current.send(content);
      
      const newMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        content,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, newMsg]);
    } else {
      console.warn('⚠️ Cannot send: Connection not open');
      // 可选：提示用户未连接
      // alert("还没连上呢！先用 /connect 连接对方");
    }
  };

  const clearChat = () => setMessages([]);

  return { myId, status, messages, connect, sendMessage, clearChat };
}