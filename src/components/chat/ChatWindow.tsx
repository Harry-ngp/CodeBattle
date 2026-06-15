import React from 'react'

interface ChatMessage {
  id: string
  author: string
  content: string
  timestamp: Date
}

interface ChatProps {
  messages: ChatMessage[]
  onSendMessage: (message: string) => void
}

export function ChatWindow({ messages, onSendMessage }: ChatProps) {
  const [input, setInput] = React.useState('')

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input)
      setInput('')
    }
  }

  return (
    <div className="flex flex-col h-96 bg-dark-800 rounded border border-dark-700">
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className="text-sm">
            <span className="text-primary-400">{msg.author}:</span>
            <span className="text-dark-200 ml-2">{msg.content}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-dark-700 p-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="flex-1 bg-dark-700 rounded px-3 py-2 text-sm focus:outline-none focus:border focus:border-primary-500"
        />
        <button
          onClick={handleSend}
          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 rounded font-semibold text-sm"
        >
          Send
        </button>
      </div>
    </div>
  )
}
