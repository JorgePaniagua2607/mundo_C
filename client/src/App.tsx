import { getChapterById } from './data/chapters';
import { useCourseStore } from './store/useCourseStore';
import { Sidebar } from './components/layout/Sidebar';
import { ChapterHeader } from './components/layout/ChapterHeader';
import { ChapterTabs } from './components/layout/ChapterTabs';
import { TheoryView } from './components/theory/TheoryView';
import { SolvedExerciseView } from './components/solved/SolvedExerciseView';
import { PracticeIDE } from './components/ide/PracticeIDE';

export default function App() {
  const currentChapterId = useCourseStore((s) => s.currentChapterId);
  const activeTab = useCourseStore((s) => s.activeTab);
  const chapter = getChapterById(currentChapterId);

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ChapterHeader chapter={chapter} />
        <ChapterTabs />

        <main className="flex-1 min-h-0 overflow-hidden">
          {activeTab === 'theory' && <TheoryView chapter={chapter} />}
          {activeTab === 'solved' && <SolvedExerciseView chapter={chapter} />}
          {activeTab === 'practice' && <PracticeIDE chapter={chapter} />}
        </main>
      </div>
    </div>
  );
}
