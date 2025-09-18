
import React, { useState, useRef, useEffect } from 'react';
import type { Message } from '../types';
import { MessageAuthor } from '../types';
import Spinner from './Spinner';
import { SendIcon, DocumentIcon, UserIcon, AiIcon } from './Icons';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  documentName: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isLoading, documentName }) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !isLoading) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const renderMessageContent = (text: string) => {
    const parts = text.split(/(`{3}[\s\S]*?`{3}|`[\s\S]*?`)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const code = part.slice(3, -3).trim();
        return (
          <pre key={index} className="bg-gray-800 text-white p-4 rounded-md overflow-x-auto my-2 text-sm">
            <code>{code}</code>
          </pre>
        );
      }
       if (part.startsWith('`') && part.endsWith('`')) {
        const code = part.slice(1, -1).trim();
        return (
          <code key={index} className="bg-gray-200 text-red-600 px-1.5 py-0.5 rounded-md text-sm font-mono">
            {code}
          </code>
        );
      }
      // Basic markdown table support
      if (part.includes('|') && part.includes('-')) {
          const rows = part.trim().split('\n').map(row => row.split('|').map(cell => cell.trim()));
          if (rows.length > 1 && rows[1].every(cell => /^-+$/.test(cell))) {
              const headers = rows[0];
              const bodyRows = rows.slice(2);
              return (
                  <div key={index} className="overflow-x-auto my-2">
                      <table className="min-w-full divide-y divide-gray-300 border border-gray-200">
                          <thead className="bg-gray-50">
                              <tr>
                                  {headers.map((header, i) => <th key={i} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>)}
                              </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                              {bodyRows.map((row, i) => (
                                  <tr key={i}>
                                      {row.map((cell, j) => <td key={j} className="px-4 py-3 text-sm text-gray-700 whitespace-pre-wrap">{cell}</td>)}
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              )
          }
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-full bg-white max-w-4xl mx-auto border-x border-gray-200">
       <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center space-x-2">
           <DocumentIcon className="h-5 w-5 text-gray-500"/>
           <span className="text-sm font-medium text-gray-700">Context: {documentName}</span>
       </div>
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${
              message.author === MessageAuthor.USER ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.author === MessageAuthor.AI && (
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                <AiIcon className="w-5 h-5 text-white" />
              </div>
            )}
            <div
              className={`max-w-xl p-4 rounded-2xl ${
                message.author === MessageAuthor.USER
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-100 text-gray-800 rounded-bl-none'
              }`}
            >
              <div className="prose prose-sm max-w-none text-inherit">{renderMessageContent(message.text)}</div>
            </div>
             {message.author === MessageAuthor.USER && (
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-5 h-5 text-gray-600" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3 justify-start">
             <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                <AiIcon className="w-5 h-5 text-white" />
              </div>
            <div className="bg-gray-100 p-4 rounded-2xl rounded-bl-none">
              <Spinner />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-200 bg-white">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask a question about the document..."
            className="w-full px-4 py-3 pr-12 text-sm text-gray-800 bg-gray-100 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="absolute inset-y-0 right-0 flex items-center justify-center w-12 text-blue-600 disabled:text-gray-400 disabled:cursor-not-allowed hover:bg-blue-100 rounded-full transition-colors"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
