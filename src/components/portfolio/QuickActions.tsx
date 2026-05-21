'use client';

interface QuickActionsProps {
  onSelect: (message: string) => void;
  isLoading?: boolean;
}

interface ActionButton {
  id: string;
  emoji: string;
  label: string;
  message: string;
  borderColor: string;
  hoverBgColor: string;
}

export default function QuickActions({
  onSelect,
  isLoading = false,
}: QuickActionsProps) {
  const actions: ActionButton[] = [
    {
      id: 'projects',
      emoji: '📁',
      label: 'Show me your projects',
      message: 'Show me your projects',
      borderColor: 'border-indigo-500/20 dark:border-indigo-500/30',
      hoverBgColor: 'hover:bg-indigo-50 dark:hover:bg-indigo-950/45',
    },
    {
      id: 'services',
      emoji: '💼',
      label: 'What services do you offer?',
      message: 'What services do you offer?',
      borderColor: 'border-emerald-500/20 dark:border-emerald-500/30',
      hoverBgColor: 'hover:bg-emerald-50 dark:hover:bg-emerald-950/45',
    },
    {
      id: 'contact',
      emoji: '✉️',
      label: 'How can I contact you?',
      message: 'How can I contact you?',
      borderColor: 'border-purple-500/20 dark:border-purple-500/30',
      hoverBgColor: 'hover:bg-purple-50 dark:hover:bg-purple-950/45',
    },
  ];

  const handleButtonClick = (action: ActionButton) => {
    if (!isLoading) {
      onSelect(action.message);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full px-4 py-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-900/10">
      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wider uppercase mb-1">
        Suggested Queries
      </span>
      <div className="flex flex-col gap-1.5">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleButtonClick(action)}
            disabled={isLoading}
            className={`
              w-full
              px-3.5
              py-2
              rounded-xl
              text-left
              text-xs
              font-semibold
              text-slate-700
              dark:text-slate-300
              bg-white
              dark:bg-slate-950
              border
              ${action.borderColor}
              ${action.hoverBgColor}
              transition-all
              duration-200
              cursor-pointer
              disabled:opacity-50
              disabled:cursor-not-allowed
              active:scale-[0.98]
              flex
              items-center
              gap-2
            `}
            aria-label={`Quick action: ${action.label}`}
            type="button"
          >
            <span className="text-sm select-none">{action.emoji}</span>
            <span className="flex-1 truncate">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
