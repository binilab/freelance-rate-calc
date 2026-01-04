import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Moon, Sun } from 'lucide-react';
import RateCalculator from './components/RateCalculator';
import ProjectEstimator from './components/ProjectEstimator';
import ProfitabilityCheck from './components/ProfitabilityCheck';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('calculator');

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const navigateToTab = (tabValue) => {
    setActiveTab(tabValue);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-background">
        {/* 헤더 */}
        <header className="border-b bg-white dark:bg-gray-800">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">프리랜서 수익 계산기</h1>
              <p className="text-sm text-muted-foreground">단가 계산부터 견적 생성까지</p>
            </div>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="다크모드 토글"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* 메인 컨텐츠 */}
        <main className="py-8">
          <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* 탭 네비게이션 */}
            <div className="border-b bg-white dark:bg-gray-800 sticky top-0 z-10">
              <Tabs.List className="max-w-7xl mx-auto px-4 flex gap-8">
                <Tabs.Trigger
                  value="calculator"
                  className="px-4 py-3 text-sm font-medium border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary transition-colors"
                >
                  단가 계산기
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="estimator"
                  className="px-4 py-3 text-sm font-medium border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary transition-colors"
                >
                  프로젝트 견적
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="profitability"
                  className="px-4 py-3 text-sm font-medium border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary transition-colors"
                >
                  수익성 분석
                </Tabs.Trigger>
              </Tabs.List>
            </div>

            {/* 탭 컨텐츠 */}
            <div className="max-w-7xl mx-auto">
              <Tabs.Content value="calculator" className="py-8">
                <RateCalculator onNavigate={navigateToTab} />
              </Tabs.Content>

              <Tabs.Content value="estimator" className="py-8">
                <ProjectEstimator onNavigate={navigateToTab} />
              </Tabs.Content>

              <Tabs.Content value="profitability" className="py-8">
                <ProfitabilityCheck onNavigate={navigateToTab} />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </main>

        {/* 푸터 */}
        <footer className="border-t bg-white dark:bg-gray-800 mt-16">
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-4">
            {/* 면책 조항 */}
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
              <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-2">⚠️ 면책 공고</h3>
              <p className="text-xs text-yellow-700 dark:text-yellow-300 leading-relaxed">
                본 서비스에서 제공하는 계산 결과는 입력된 데이터를 바탕으로 한 추정치이며, 
                실제 수령액 및 세금은 개별 상황과 법령에 따라 달라질 수 있습니다. 
                본 서비스는 계산 결과에 대한 법적 책임을 지지 않습니다.
              </p>
            </div>
            
            {/* 저작권 정보 */}
            <div className="text-center text-sm text-muted-foreground">
              <p>프리랜서 수익 최적화 계산기 © 2026</p>
              
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
