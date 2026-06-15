interface TopicCardProps {
  id: string
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  problemCount: number
  onClick: (id: string) => void
}

const difficultyColors = {
  Easy: 'text-green-400',
  Medium: 'text-yellow-400',
  Hard: 'text-red-400',
}

export function TopicCard({
  id,
  title,
  description,
  difficulty,
  problemCount,
  onClick,
}: TopicCardProps) {
  return (
    <button
      onClick={() => onClick(id)}
      className="p-6 bg-dark-800 rounded-lg border border-dark-700 hover:border-primary-500 transition text-left"
    >
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-dark-400 mb-4 text-sm">{description}</p>
      <div className="flex justify-between items-center text-sm">
        <span className={`font-semibold ${difficultyColors[difficulty]}`}>
          {difficulty}
        </span>
        <span className="text-dark-300">{problemCount} problems</span>
      </div>
    </button>
  )
}

interface TopicGridProps {
  topics: TopicCardProps[]
  onSelectTopic: (id: string) => void
}

export function TopicGrid({ topics, onSelectTopic }: TopicGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          {...topic}
          onClick={onSelectTopic}
        />
      ))}
    </div>
  )
}
