/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, PaperclipIcon } from './icons';
import { ChatMessage } from '../types';
import Spinner from './Spinner';

interface ChatbotProps {
  messages: ChatMessage[];
  onClose: () => void;
  onSubmit: (message: string, image?: File | null) => void;
  isLoading: boolean;
}

const Chatbot: React.FC<ChatbotProps> = ({ messages, onClose, onSubmit, isLoading }) => {
  const [input, setInput] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Revoke object URL on unmount to prevent memory leaks from preview
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
    // Reset the input value so the same file can be selected again
    if (event.target) {
       event.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || imageFile) && !isLoading) {
      onSubmit(input.trim(), imageFile);
      setInput('');
      handleRemoveImage();
    }
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants = {
    hidden: { y: '100%', opacity: 0 },
    visible: { y: 0, opacity: 1 },
    exit: { y: '100%', opacity: 0 },
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/30 backdrop-blur-sm"
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      onClick={onClose}
    >
      <motion.div
        className="relative bg-white w-full h-[80%] sm:h-auto sm:max-h-[85vh] sm:max-w-md rounded-t-2xl sm:rounded-2xl flex flex-col shadow-2xl"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-serif tracking-wider text-gray-800">AI Image Chat</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800">
            <XIcon className="w-6 h-6"/>
          </button>
        </header>

        {/* Messages */}
        <div className="flex-grow p-4 overflow-y-auto space-y-4">
          <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-sm">
            <p><span className="font-bold">Try an edit:</span> "add a hat", "make the background a beach", "change aspect ratio to 16:9", or "turn this into a sketch".</p>
          </div>
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-end gap-2 ${msg.author === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${msg.author === 'user' ? 'bg-gray-800 text-white rounded-br-lg' : 'bg-gray-100 text-gray-800 rounded-bl-lg'}`}>
                {msg.imageUrl && (
                    <img
                      src={msg.imageUrl}
                      alt="User upload"
                      className="max-w-full h-auto max-h-48 object-contain rounded-lg mb-2 cursor-pointer"
                      onClick={() => window.open(msg.imageUrl, '_blank')}
                      title="Click to view full image"
                    />
                )}
                {msg.text && <p className="text-sm break-words">{msg.text}</p>}
              </div>
            </div>
          ))}
          {isLoading && messages.length > 0 && messages[messages.length - 1]?.author === 'user' && (
             <div className="flex items-end gap-2 justify-start">
               <div className="max-w-[80%] px-4 py-2 rounded-2xl bg-gray-100 text-gray-800 rounded-bl-lg">
                 <div className="flex items-center gap-2">
                    <Spinner />
                    <span className="text-sm italic">Thinking...</span>
                 </div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <footer className="p-4 border-t border-gray-200 flex-shrink-0 bg-white">
          <AnimatePresence>
            {imagePreview && (
              <motion.div
                layout
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: '0.5rem' }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="overflow-hidden"
              >
                <div className="bg-gray-100 rounded-lg p-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={imagePreview} alt="Preview" className="w-10 h-10 object-cover rounded-md flex-shrink-0" />
                    <p className="text-sm text-gray-700 truncate font-medium flex-shrink min-w-0">{imageFile?.name ?? 'Image'}</p>
                  </div>
                  <button
                    onClick={handleRemoveImage}
                    className="p-1 text-gray-500 hover:text-gray-800 rounded-full hover:bg-gray-200 transition-colors flex-shrink-0"
                    aria-label="Remove image"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/png, image/jpeg, image/webp, image/avif, image/heic, image/heif"
                onChange={handleFileChange}
            />
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="p-2 text-gray-500 hover:text-gray-800 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 flex-shrink-0"
                aria-label="Attach image"
            >
                <PaperclipIcon className="w-5 h-5" />
            </button>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Add image or describe edit..."
                className="flex-grow px-4 py-2 bg-gray-100 border border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800 transition-all"
                disabled={isLoading}
            />
            <button
                type="submit"
                disabled={isLoading || (!input.trim() && !imageFile)}
                className="px-5 py-2 bg-gray-900 text-white font-semibold rounded-full transition-colors hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed active:scale-95 flex-shrink-0"
            >
                Send
            </button>
          </form>
        </footer>
      </motion.div>
    </motion.div>
  );
};

export default Chatbot;
