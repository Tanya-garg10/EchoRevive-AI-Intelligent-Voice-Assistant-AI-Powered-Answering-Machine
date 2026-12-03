import React from 'react'
import { VoicemailMessage } from '../../types/voicemail'

interface MessageDetailProps {
  message: VoicemailMessage
  onBack: () => void
  onMarkAsRead: () => void
  onDelete: () => void
  onArchive: () => void
}

const MessageDetail: React.FC<MessageDetailProps> = ({
  message,
  onBack,
  onMarkAsRead,
  onDelete,
  onArchive,
}) => {
  return (
    <div className="card-glass p-6 space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-soft-cream/60 hover:text-soft-cream">
          ← Back to list
        </button>
        <div className="flex gap-2">
          <button onClick={onMarkAsRead} className="text-xs px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10">
            Mark read
          </button>
          <button onClick={onArchive} className="text-xs px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10">
            Archive
          </button>
          <button onClick={onDelete} className="text-xs px-3 py-1 rounded-lg bg-error-red/20 text-error-red hover:bg-error-red/30">
            Delete
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-soft-cream">{message.senderName}</h2>
        <p className="text-sm text-soft-cream/60">{message.senderPhone}</p>
      </div>

      {message.audioUrl && (
        <audio controls src={message.audioUrl} className="w-full" />
      )}

      <div>
        <h3 className="text-sm font-semibold text-soft-cream/80 mb-1">Transcription</h3>
        <p className="text-sm text-soft-cream/70">{message.transcription}</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-soft-cream/80 mb-1">AI Summary</h3>
        <p className="text-sm text-soft-cream/70">{message.summary}</p>
      </div>

      {message.aiAnalysis && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-soft-cream/60">Intent: </span><span className="text-soft-cream">{message.aiAnalysis.intent}</span></div>
          <div><span className="text-soft-cream/60">Confidence: </span><span className="text-soft-cream">{message.aiAnalysis.confidence}%</span></div>
          <div className="col-span-2"><span className="text-soft-cream/60">Sentiment: </span><span className="text-soft-cream">{message.aiAnalysis.sentiment}</span></div>
        </div>
      )}
    </div>
  )
}

export default MessageDetail
