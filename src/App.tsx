import React, { useState, useEffect } from 'react';
import { getStoredProgress, loadProgressAsync, UserProgress } from './data/db';
import { Lesson } from './data/mockData';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { TranslateView } from './components/TranslateView';
import { AiTeacherView } from './components/AiTeacherView';
import { QuizView } from './components/QuizView';
import { ProfileView } from './components/ProfileView';
import { Wifi, WifiOff, Battery, Signal } from 'lucide-react';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => getStoredProgress());
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Hydrate from IndexedDB on startup so persisted state survives reloads
  useEffect(() => {
    let active = true;
    loadProgressAsync().then((loaded) => {
      if (active) {
        setProgress(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setCurrentTab('learn');
  };

  const handleOpenQuiz = () => {
    setCurrentTab('quiz');
  };

  const fontClass = progress.settings.fontSize === 'large' ? 'text-[17px]' : 'text-[15px]';
  const mainBgClass = progress.settings.theme === 'cool' ? 'bg-blue-50/60' : 'bg-slate-50';

  return (
    <div className={`min-h-screen bg-slate-100 flex items-center justify-center p-0 sm:py-6 ${fontClass}`}>
      {/* Mobile Android Container Frame */}
      <div className="w-full min-h-screen sm:min-h-0 sm:max-w-md sm:h-[844px] bg-white sm:rounded-[38px] sm:shadow-2xl sm:border-[8px] sm:border-slate-800 flex flex-col overflow-hidden relative">
        {/* Desktop preview device frame bar (hidden on actual Android phones) */}
        <div className="hidden sm:flex bg-blue-900 text-white px-4 py-2 justify-between items-center text-[11px] font-medium shrink-0 select-none">
          <span>English Khmer AI</span>
          <div className="flex items-center space-x-2">
            {!isOnline && (
              <span className="flex items-center gap-1 text-amber-300">
                <WifiOff size={12} /> ក្រៅបណ្តាញ
              </span>
            )}
            <Signal size={12} />
            <Wifi size={12} />
            <Battery size={14} />
          </div>
        </div>

        {/* Non-intrusive offline banner on real mobile screens */}
        {!isOnline && (
          <div className="sm:hidden bg-amber-500 text-white px-3 py-1.5 text-[11px] font-bold flex items-center justify-center gap-1.5 shrink-0">
            <WifiOff size={13} />
            <span>របៀបក្រៅបណ្តាញ (Offline) — មេរៀន និងតេស្តដំណើរការធម្មតា</span>
          </div>
        )}

        {/* App Content Area */}
        <main className={`flex-1 overflow-y-auto p-4 ${mainBgClass}`}>
          {currentTab === 'home' && (
            <HomeView
              progress={progress}
              isOnline={isOnline}
              onSelectTab={setCurrentTab}
              onSelectLesson={handleSelectLesson}
              onOpenQuiz={handleOpenQuiz}
            />
          )}

          {currentTab === 'learn' && (
            <LearnView
              progress={progress}
              setProgress={setProgress}
              selectedLessonProp={selectedLesson}
              onClearSelectedLesson={() => setSelectedLesson(null)}
              onOpenQuiz={handleOpenQuiz}
            />
          )}

          {currentTab === 'translate' && (
            <TranslateView progress={progress} setProgress={setProgress} isOnline={isOnline} />
          )}

          {currentTab === 'ai' && <AiTeacherView progress={progress} isOnline={isOnline} />}

          {currentTab === 'quiz' && (
            <QuizView
              progress={progress}
              setProgress={setProgress}
              onBackToLearn={() => setCurrentTab('learn')}
            />
          )}

          {currentTab === 'profile' && (
            <ProfileView
              progress={progress}
              setProgress={setProgress}
              onOpenQuiz={handleOpenQuiz}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      </div>
    </div>
  );
}
