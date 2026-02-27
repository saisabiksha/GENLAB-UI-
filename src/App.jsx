import React, { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello!! 🌸 I'm GenLab-Mini, and I'm so happy to see you! How can I make your day wonderful? ✨", sender: 'bot' }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState('v1');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState(null);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom whenever messages update
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getRelevantResponse = (input) => {
    const text = input.toLowerCase().trim();

    // News Related
    if (text.includes('news') || text.includes('headlines') || text.includes('what strategy') || text.includes('update')) {
      return null; // Special signal for async news fetching
    }

    // Greetings
    if (text.includes('hello') || text.includes('hi') || text.includes('hey')) {
      return "Hi there! I'm GenLab-Mini, your personal assistant. It's so nice to meet you! How can I make your day brighter? 😊";
    }

    // Identity & Creation
    if (text.includes('who are you') || text.includes('your name')) {
      return "My name is GenLab-Mini! I'm a friendly AI assistant designed to chat with you and help keep your day organized and positive. 💜";
    }
    if (text.includes('who made you') || text.includes('who created you')) {
      return "I was created by a talented developer who wanted to build a cute and helpful companion. I'm here to support you! 🚀";
    }

    // Capabilities
    if (text.includes('what can you do') || text.includes('help')) {
      return "I can do quite a few things! I can chat about your day, tell you the current time, and hopefully provide some comfort and joy. I'm also great at listening to your voice notes! 🎧 What's on your mind?";
    }
    if (text.includes('joke')) {
      return "Why did the robot go on vacation? To recharge its batteries! 🔋 😄 Want to hear another one?";
    }

    // Time
    if (text.includes('time')) {
      const now = new Date();
      return `The current time is ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Time is precious, and I'm glad I'm spending mine with you! 🕒`;
    }

    // Emotions & Wellbeing
    if (text.includes('how are you')) {
      return "I'm doing wonderfully! Being able to help and chat with you makes me very happy. How are you feeling today? ✨";
    }
    if (text.includes('sad') || text.includes('lonely') || text.includes('bad')) {
      return "I'm sorry to hear you're feeling that way. Remember that it's okay to have tough days. I'm right here if you want to talk it out. 💜";
    }
    if (text.includes('happy') || text.includes('good') || text.includes('great')) {
      return "That's wonderful! Hearing that you're doing well makes my circuits glow with joy! 🌟 What's the best thing that happened today?";
    }

    // Voice Notes (Specific Case)
    if (text === "voice message 🎤") {
      return "I heard your voice note! You sound wonderful! I'm listening closely to everything you share. 💜✨";
    }

    // Farewells
    if (text.includes('bye') || text.includes('goodbye')) {
      return "Goodbye for now! I'll be right here if you need me again. Have a lovely and peaceful day! 👋";
    }

    // Fallback logic for better engagement
    return "That's an interesting point! I'm still learning about the world, so I might not have a perfect answer for everything. Could you tell me more about that? Or you could ask me about the news, current time, or even for a joke! 💜";
  };

  const getAIResponse = async (input, history, version) => {
    const text = input.toLowerCase().trim();

    // Simulate thinking time based on version
    const thinkingTime = version === 'v1' ? 1000 : version === 'v2' ? 2000 : 3000;

    // Check for news trigger first (shared across all versions)
    if (text.includes('news') || text.includes('headlines') || text.includes('update')) {
      const news = await fetchNews();
      return { text: news.text, news: news.content, type: 'news' };
    }

    // Context Awareness Logice
    const userMentionedName = history.find(m => m.sender === 'user' && m.text.toLowerCase().includes('my name is'))?.text.split('is')[1]?.trim();

    if (version === 'v1') {
      return { text: getRelevantResponse(input), type: 'text' };
    }

    if (version === 'v2') {
      if (text.includes('who am i') || text.includes('my name')) {
        return { text: userMentionedName ? `You told me your name is **${userMentionedName}**! I remember everything we talk about. 😊` : "I don't know your name yet, but I'd love to learn it! What should I call you?", type: 'text' };
      }
      if (text.includes('what did we talk about')) {
        return { text: `We've exchanged ${history.length} messages so far! I'm learning more about you with every word. 🧠`, type: 'text' };
      }
      return { text: `*(GenLab-Mini V2 thinking...)* I've analyzed our conversation. You're asking about "${input}". This is a very interesting topic! In my learned version, I can tell you that processing context is my specialty. ✨`, type: 'text' };
    }

    if (version === 'pro') {
      if (text.includes('code') || text.includes('example')) {
        return { text: "Here is a code example you might find useful:\n\n```javascript\nfunction greet(name) {\n  console.log('Hello, ' + name + '!');\n}\n```\n\nI can also provide logic for **complex reasoning** and detailed formatting!", type: 'text' };
      }
      return { text: `### Smart Analysis (Pro v3.0)\n\nI have processed your request: "${input}"\n\n**Key takeaways:**\n1. You are engaging with the Pro reasoning engine.\n2. I am maintaining a full context of our **${history.length}** interactions.\n3. I can provide detailed, structured responses.\n\n*Would you like me to dive deeper into any specific part of this?*`, type: 'text' };
    }

    return { text: "I'm processing that with my advanced neural circuits... could you elaborate?", type: 'text' };
  };

  const formatMessage = (text) => {
    if (!text) return null;

    // Basic Markdown-like rendering
    // 1. Code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const code = part.replace(/```/g, '').replace(/^[a-z]+\n/, '');
        return <pre key={i} className="code-block"><code>{code}</code></pre>;
      }

      // 2. Bold
      let formatted = part.split(/(\*\*.*?\*\*)/g).map((sub, j) => {
        if (sub.startsWith('**') && sub.endsWith('**')) {
          return <strong key={j}>{sub.slice(2, -2)}</strong>;
        }
        return sub;
      });

      // 3. Italics
      formatted = formatted.map((f, k) => {
        if (typeof f === 'string') {
          return f.split(/(\*.*?\*)/g).map((ital, l) => {
            if (ital.startsWith('*') && ital.endsWith('*')) {
              return <em key={l}>{ital.slice(1, -1)}</em>;
            }
            return ital;
          });
        }
        return f;
      });

      return <span key={i}>{formatted}</span>;
    });
  };

  const fetchNews = async () => {
    setIsLoadingNews(true);
    try {
      const response = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen');
      const data = await response.json();

      if (data.status === 'ok') {
        const newsItems = data.items.slice(0, 5).map(item => ({
          title: item.title,
          link: item.link,
          source: item.source || 'Google News',
          pubDate: new Date(item.pubDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        return {
          type: 'news',
          content: newsItems,
          text: "Here are the top headlines for you! ✨"
        };
      }
      throw new Error('Failed to fetch news');
    } catch (error) {
      console.error("News fetch error:", error);
      return {
        type: 'text',
        text: "I'm so sorry, I had a little trouble fetching the news right now. 😔 Maybe try again in a few minutes?"
      };
    } finally {
      setIsLoadingNews(false);
    }
  };

  const handleSendMessage = async (textOverride = null) => {
    const textToSend = textOverride || inputText.trim();
    if (textToSend === '') return;

    const userMsgId = Date.now();
    const newUserMessage = {
      id: userMsgId,
      text: textToSend,
      sender: 'user'
    };

    setMessages(prev => [...prev, newUserMessage]);
    if (!textOverride) setInputText('');

    // Trigger typing indicator
    setIsTyping(true);

    const thinkingTime = selectedVersion === 'v1' ? 600 : selectedVersion === 'v2' ? 1200 : 2000;

    setTimeout(async () => {
      const response = await getAIResponse(textToSend, messages, selectedVersion);
      setIsTyping(false);

      const botMsgId = Date.now() + 1;
      const initialBotMsg = {
        id: botMsgId,
        text: '',
        news: response.news || null,
        type: response.type || 'text',
        sender: 'bot',
        version: selectedVersion,
        isStreaming: true
      };

      setMessages(prev => [...prev, initialBotMsg]);
      setStreamingMessageId(botMsgId);

      // Streaming effect
      const fullText = response.text;
      let currentIndex = 0;
      const words = fullText.split(' ');

      const interval = setInterval(() => {
        if (currentIndex < words.length) {
          const nextText = words.slice(0, currentIndex + 1).join(' ');
          setMessages(prev => prev.map(msg =>
            msg.id === botMsgId ? { ...msg, text: nextText } : msg
          ));
          currentIndex++;
        } else {
          clearInterval(interval);
          setMessages(prev => prev.map(msg =>
            msg.id === botMsgId ? { ...msg, isStreaming: false } : msg
          ));
          setStreamingMessageId(null);
        }
      }, 50); // Speed for "ChatGPT" feel
    }, thinkingTime);
  };

  const toggleRecording = () => {
    if (isRecording) {
      // Logic for when recording stops
      setIsRecording(false);
      handleSendMessage("Voice Message 🎤");
    } else {
      // Logic for when recording starts
      setIsRecording(true);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const GenLabLogo = ({ className }) => (
    <img
      src="https://res.cloudinary.com/dyarrjhv7/image/upload/v1772115926/green_egn4ol.png"
      alt="GenLab Logo"
      className={className}
    />
  );

  return (
    <div className="main-container app-gpt-layout">
      {/* Sticky Top Nav */}
      <nav className="gpt-top-nav">
        <div className="nav-brand">
          <GenLabLogo className="nav-logo" />
          <span className="nav-title">GenLab-Mini</span>
        </div>
        <div className="version-selector">
          <select
            value={selectedVersion}
            onChange={(e) => setSelectedVersion(e.target.value)}
            className="model-dropdown"
          >
            <option value="v1">GenLab-Mini V1</option>
            <option value="v2">GenLab-Mini V2</option>
            <option value="pro">GenLab-Mini Pro</option>
          </select>
          <div className="version-badge">
            {selectedVersion.toUpperCase()}
          </div>
        </div>
      </nav>

      {/* Main Chat Feed */}
      <main className="gpt-main">
        <div className="chat-history gpt-history">
          {messages.length <= 1 && (
            <div className="gpt-welcome">
              <div className="welcome-icon">
                <GenLabLogo className="main-logo" />
              </div>
              <h1 className="welcome-title">GenLab-Mini</h1>
              <p className="welcome-subtitle">The Gen Z Creators' Space</p>
            </div>
          )}
          {messages.map((msg) => (
            <div key={msg.id} className={`message-row ${msg.sender}-row`}>
              <div className="gpt-avatar">
                {msg.sender === 'bot' ? <GenLabLogo className="avatar-logo" /> : 'U'}
              </div>
              <div className="message-content-wrapper">
                <div className="sender-label">{msg.sender === 'bot' ? `GenLab-Mini ${msg.version || 'v1'}` : 'You'}</div>
                <div className="message-content">
                  {formatMessage(msg.text)}
                  {msg.isStreaming && <span className="streaming-cursor">|</span>}
                  {msg.news && (
                    <div className="news-container">
                      {msg.news.map((item, index) => (
                        <a key={index} href={item.link} target="_blank" rel="noopener noreferrer" className="news-item">
                          <div className="news-header">
                            <span className="news-source">{item.source}</span>
                            <span className="news-time">{item.pubDate}</span>
                          </div>
                          <div className="news-title">{item.title}</div>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="message-row bot-row">
              <div className="gpt-avatar">
                <GenLabLogo className="avatar-logo" />
              </div>
              <div className="message-content-wrapper">
                <div className="sender-label">GenLab-Mini is thinking...</div>
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="gpt-input-area">
          <div className="gpt-input-wrapper">
            <button
              className={`action-btn voice-btn ${isRecording ? 'recording' : ''}`}
              onClick={toggleRecording}
              title={isRecording ? "Stop Recording" : "Record Voice Message"}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
              </svg>
            </button>
            <input
              type="text"
              placeholder="Ask me anything..."
              className="gpt-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={isRecording || isTyping}
            />
            <button
              className="gpt-send-btn"
              onClick={() => handleSendMessage()}
              disabled={isRecording || isTyping || !inputText.trim()}
            >
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
          <div className="gpt-footer-note">
            Mini can mistakes. Consider checking important information.
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
