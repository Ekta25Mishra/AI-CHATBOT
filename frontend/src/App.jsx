import { useState, useRef, useEffect } from 'react'
import {io} from "socket.io-client"
import './App.css'

function App() {
  const [socket,setSocket]= useState(null);

  const [messages, setMessages] = useState([
   /*  { id: 1, text: 'Hello! How can I help you today?', sender: 'bot' } */
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  /* const botResponses = [
    "That's interesting! Tell me more about that.",
    "I understand. Let me help you with that.",
    "Great question! Here's what I think...",
    "I appreciate your input. Could you elaborate?",
    "That's a good point. Let me consider that.",
    "I'm here to help. What else would you like to discuss?",
    "Thanks for sharing! How can I assist you further?",
    "Got it! Is there anything specific you'd like to know?"
  ] */

 /*  const getRandomResponse = () => {
    return botResponses[Math.floor(Math.random() * botResponses.length)]
  } */

  const handleSend = () => {
    if (input.trim() === '') return
    
    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user'
    }
    
    setMessages([...messages, userMessage])
    socket.emit("ai-message", input)
    //setIsTyping(true)
    setInput('')


    /* setTimeout(() => {
      const botMessage = {
        id: Date.now() + 1,
        text: getRandomResponse(),
        sender: 'bot'
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000) */
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend()
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(()=>{
    let socketInstance = io("http://localhost:3000");
    setSocket(socketInstance);

    socketInstance.on("ai-message-response", (response)=>{
      const botMessage = {
        id: Date.now() + 1,
        text: response,
        timestamp: new Date().toLocaleTimeString(),
        sender: "bot"
      }
      setMessages(prevMessages => [...prevMessages, botMessage])
    })
  },[])

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="header-content">
          <div className="logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="header-text">
            <h1>Chat Assistant</h1>
            <p>Always ready to help</p>
          </div>
        </div>
        <div className="status-indicator">
          <span className="status-dot"></span>
          <span className="status-text">Online</span>
        </div>
      </div>
      
      <div className="chat-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-avatar">
              {message.sender === 'bot' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
            </div>
            <div className="message-content">
              <div className="message-bubble">
                {message.text}
              </div>
              <div className="message-time">
                {new Date(message.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="message bot">
            <div className="message-avatar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </div>
            <div className="message-content">
              <div className="message-bubble typing">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chat-input-container">
        <div className="input-wrapper">
          <input
            type="text"
            className="chat-input"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="send-button" onClick={handleSend} disabled={!input.trim() || isTyping}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
