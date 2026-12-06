import React, { useEffect, useRef, useState } from 'react';
import { Check, Clock, Flame, Infinity as InfinityIcon, Puzzle, Zap } from 'lucide-react';
import { GameConfig } from '../config/gameConfig';
import { PuzzleDef } from '../engine/puzzles';
import { GameResult } from '../engine/wolfSheepEngine';
import { Translations, getResultSummaryText } from '../i18n/translations';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  kind: 'system' | 'user' | 'bot';
}

interface LeftSidebarProps {
  config: GameConfig;
  sheepName: string;
  wolfName: string;
  result: GameResult | null;
  activePuzzle: PuzzleDef | null;
  chatMessages: ChatMessage[];
  t: Translations;
  onSendChat: (text: string) => void;
  onNextPuzzle?: () => void;
  onExitPuzzle?: () => void;
}

const QUICK_CHATS = ['HI', 'GL', 'HF', 'U2'] as const;

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  config,
  sheepName,
  wolfName,
  result,
  activePuzzle,
  chatMessages,
  t,
  onSendChat,
  onNextPuzzle,
  onExitPuzzle,
}) => {
  const [chatEnabled, setChatEnabled] = useState(true);
  const [draft, setDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [chatMessages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !chatEnabled) return;
    onSendChat(trimmed);
    setDraft('');
  };

  const renderSpeedIcon = () => {
    if (activePuzzle) {
      return <Puzzle className="h-7 w-7 shrink-0 text-[#9c9995]" strokeWidth={1.6} />;
    }
    switch (config.timeControl.category) {
      case 'Bullet':
        return <Zap className="h-7 w-7 shrink-0 text-[#9c9995]" strokeWidth={1.6} />;
      case 'Blitz':
        return <Flame className="h-7 w-7 shrink-0 text-[#9c9995]" strokeWidth={1.6} />;
      case 'Rapid':
        return <Clock className="h-7 w-7 shrink-0 text-[#9c9995]" strokeWidth={1.6} />;
      default:
        return <InfinityIcon className="h-7 w-7 shrink-0 text-[#9c9995]" strokeWidth={1.6} />;
    }
  };

  const resultSummary = result ? getResultSummaryText(result, t) : null;
  const activePuzzleCopy = activePuzzle ? t.puzzles[activePuzzle.id] : null;

  return (
    <aside className="flex w-full flex-col gap-3">
      {/* Top Game Meta Card */}
      <div className="rounded-[4px] bg-[#262421] p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
        <div className="flex items-start gap-3">
          {renderSpeedIcon()}
          <div className="min-w-0 flex-1">
            {activePuzzle ? (
              <>
                <div className="truncate text-[13.5px] font-medium text-[#d8d6d3]">
                  {t.sidebar.puzzleLabel} · {activePuzzle.rating}
                </div>
                <div className="text-[12px] text-[#8d8a87]">
                  {activePuzzleCopy?.title ?? activePuzzle.title}
                </div>
              </>
            ) : (
              <>
                <div className="truncate text-[13.5px] font-medium text-[#d8d6d3]">
                  {config.timeControl.label} ·{' '}
                  {config.mode === 'bot' ? t.sidebar.vsBot : t.sidebar.twoPlayers} ·{' '}
                  {t.timeCategories[config.timeControl.category]}
                </div>
                <div className="text-[12px] text-[#8d8a87]">
                  {t.sidebar.gameSubtitle}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Player legend lines */}
        <div className="mt-3 space-y-1.5 border-t border-[#33302c] pt-2.5 text-[13px]">
          <div className="flex items-center gap-2 text-[#cfcdca]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#e6e4e0]" />
            <span className="truncate">{sheepName}</span>
          </div>
          <div className="flex items-center gap-2 text-[#b8b6b3]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#8e8b88] bg-transparent" />
            <span className="truncate">{wolfName}</span>
          </div>
        </div>

        {/* Puzzle instructions or final result line */}
        {activePuzzle && (
          <div className="mt-3 border-t border-[#33302c] pt-2.5 text-[12.5px] leading-relaxed text-[#bab8b5]">
            <p>{activePuzzleCopy?.description ?? activePuzzle.description}</p>
            <div className="mt-2.5 flex items-center gap-2">
              {onNextPuzzle && (
                <button
                  type="button"
                  onClick={onNextPuzzle}
                  className="rounded-[3px] bg-[#3692e7] px-2.5 py-1 text-[12px] font-medium text-white transition-colors hover:bg-[#2a81d2] whitespace-nowrap"
                >
                  {t.sidebar.nextPuzzle}
                </button>
              )}
              {onExitPuzzle && (
                <button
                  type="button"
                  onClick={onExitPuzzle}
                  className="rounded-[3px] bg-[#35322e] px-2.5 py-1 text-[12px] text-[#cfcdca] transition-colors hover:bg-[#44403b] whitespace-nowrap"
                >
                  {t.sidebar.backToGame}
                </button>
              )}
            </div>
          </div>
        )}

        {resultSummary && (
          <div className="mt-3 border-t border-[#33302c] pt-2.5 text-[12.5px] font-medium text-[#e4e2df]">
            {resultSummary}
          </div>
        )}
      </div>

      {/* Chat Room Card */}
      <div className="flex h-[260px] flex-col overflow-hidden rounded-[4px] bg-[#262421] shadow-[0_2px_10px_rgba(0,0,0,0.45)] lg:h-[430px]">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-[#33302c] px-3.5 py-2.5">
          <span className="text-[13.5px] font-medium text-[#b5b3b0]">
            {t.sidebar.chatTitle}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={chatEnabled}
            aria-label={t.sidebar.chatToggleAria}
            onClick={() => setChatEnabled((v) => !v)}
            className={`relative flex h-5 w-10 items-center rounded-[3px] p-0.5 transition-colors ${
              chatEnabled ? 'bg-[#629924]' : 'bg-[#3c3935]'
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#262421] text-[#8cc63f] transition-transform duration-150 ${
                chatEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            >
              {chatEnabled && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
          </button>
        </div>

        {/* Messages */}
        <div
          ref={listRef}
          className="flex-1 space-y-2 overflow-y-auto px-3.5 py-3 text-[12.5px] leading-snug"
        >
          {!chatEnabled ? (
            <div className="flex h-full items-center justify-center text-center text-[#6e6b68]">
              {t.sidebar.chatMuted}
            </div>
          ) : (
            chatMessages.map((msg) => (
              <div key={msg.id} className="break-words">
                {msg.kind === 'system' ? (
                  <span className="italic text-[#888581]">{msg.text}</span>
                ) : (
                  <>
                    <span
                      className={`mr-1.5 font-semibold ${
                        msg.kind === 'user' ? 'text-[#3692e7]' : 'text-[#b5b2ae]'
                      }`}
                    >
                      {msg.sender}
                    </span>
                    <span className="text-[#d6d4d0]">{msg.text}</span>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="border-t border-[#33302c]">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={!chatEnabled}
            placeholder={
              chatEnabled
                ? t.sidebar.chatPlaceholder
                : t.sidebar.chatDisabledPlaceholder
            }
            maxLength={140}
            className="w-full bg-[#1f1d1a] px-3 py-2 text-[12.5px] text-[#e2e0dc] placeholder-[#75726e] outline-none focus:bg-[#1a1816] disabled:opacity-50"
          />
        </form>

        {/* Quick-Chat Row */}
        <div className="grid grid-cols-4 divide-x divide-[#33302c] border-t border-[#33302c] bg-[#211f1c]">
          {QUICK_CHATS.map((code) => (
            <button
              key={code}
              type="button"
              disabled={!chatEnabled}
              onClick={() => onSendChat(code)}
              className="py-1.5 text-center text-[11.5px] font-medium text-[#96938f] transition-colors hover:bg-[#33302c] hover:text-white disabled:opacity-35"
            >
              {code}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
