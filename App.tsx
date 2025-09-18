
import React, { useState, useCallback } from 'react';
import { DocumentFile, Message, MessageAuthor } from './types';
import FileUpload from './components/FileUpload';
import ChatInterface from './components/ChatInterface';
import { queryFinancialDocument } from './services/geminiService';
import { LogoIcon } from './components/Icons';

const App: React.FC = () => {
  const [documentFile, setDocumentFile] = useState<DocumentFile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setDocumentFile({
          name: file.name,
          mimeType: file.type,
          base64: base64String,
        });
        setMessages([
          {
            author: MessageAuthor.AI,
            text: `I've analyzed the document "${file.name}". What would you like to know? You can ask about revenue, expenses, profits, or specific financial metrics.`,
          },
        ]);
        setIsLoading(false);
      };
      reader.onerror = () => {
        throw new Error('Failed to read the file.');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error processing file:', error);
      setMessages([
        {
          author: MessageAuthor.AI,
          text: `Sorry, I encountered an error while processing the file. Please try again.`,
        },
      ]);
      setIsLoading(false);
    }
  };

  const handleSendMessage = useCallback(async (text: string) => {
    if (!documentFile) return;

    const userMessage: Message = { author: MessageAuthor.USER, text };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const aiResponse = await queryFinancialDocument(documentFile, text);
      const aiMessage: Message = { author: MessageAuthor.AI, text: aiResponse };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error querying Gemini:', error);
      const errorMessage: Message = {
        author: MessageAuthor.AI,
        text: "I'm sorry, but I'm having trouble connecting to my brain right now. Please try asking again in a moment.",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [documentFile]);

  const handleReset = () => {
    setDocumentFile(null);
    setMessages([]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen font-sans antialiased text-gray-800">
      <header className="bg-white shadow-md p-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <LogoIcon className="h-8 w-8 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800">Financial Document Q&A Assistant</h1>
        </div>
        {documentFile && (
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
          >
            Upload New Document
          </button>
        )}
      </header>
      <main className="flex-1 overflow-hidden">
        {!documentFile ? (
          <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
        ) : (
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            documentName={documentFile.name}
          />
        )}
      </main>
    </div>
  );
};

export default App;
