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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
        {/* 헤더 */}
        <header className="backdrop-blur-md bg-white/80 dark:bg-gray-800/80 border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                프리랜서 수익 계산기
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">단가 계산부터 견적 생성까지, 한 곳에서</p>
            </div>
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110 active:scale-95"
              aria-label="다크모드 토글"
            >
              {darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-purple-600" />}
            </button>
          </div>
        </header>

        {/* 메인 컨텐츠 */}
        <main className="py-8">
          <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* 탭 네비게이션 */}
            <div className="backdrop-blur-md bg-white/80 dark:bg-gray-800/80 border-b border-gray-200/50 dark:border-gray-700/50 sticky top-[73px] z-10 shadow-sm">
              <Tabs.List className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 sm:gap-2">
                <Tabs.Trigger
                  value="calculator"
                  className="px-4 sm:px-6 py-3 text-sm font-semibold rounded-t-lg border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 data-[state=active]:bg-blue-50/50 dark:data-[state=active]:bg-blue-900/20 transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-700/50"
                >
                  💰 단가 계산기
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="estimator"
                  className="px-4 sm:px-6 py-3 text-sm font-semibold rounded-t-lg border-b-2 border-transparent data-[state=active]:border-purple-600 data-[state=active]:text-purple-600 data-[state=active]:bg-purple-50/50 dark:data-[state=active]:bg-purple-900/20 transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-700/50"
                >
                  📋 프로젝트 견적
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="profitability"
                  className="px-4 sm:px-6 py-3 text-sm font-semibold rounded-t-lg border-b-2 border-transparent data-[state=active]:border-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-green-50/50 dark:data-[state=active]:bg-green-900/20 transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-700/50"
                >
                  📊 수익성 분석
                </Tabs.Trigger>
              </Tabs.List>
            </div>

            {/* 탭 컨텐츠 */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <Tabs.Content value="calculator" className="py-8 animate-in fade-in duration-300">
                <RateCalculator onNavigate={navigateToTab} />
              </Tabs.Content>

              <Tabs.Content value="estimator" className="py-8 animate-in fade-in duration-300">
                <ProjectEstimator onNavigate={navigateToTab} />
              </Tabs.Content>

              <Tabs.Content value="profitability" className="py-8 animate-in fade-in duration-300">
                <ProfitabilityCheck onNavigate={navigateToTab} />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </main>

        {/* 푸터 */}
        <footer className="border-t border-gray-200/50 dark:border-gray-700/50 backdrop-blur-md bg-white/80 dark:bg-gray-800/80 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            {/* 면책 조항 */}
            <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 border border-yellow-200 dark:border-yellow-800/50 rounded-xl shadow-sm">
              <h3 className="text-sm font-bold text-yellow-800 dark:text-yellow-200 mb-2 flex items-center gap-2">
                <span>⚠️</span> 면책 공고
              </h3>
              <p className="text-xs text-yellow-700 dark:text-yellow-300 leading-relaxed">
                본 서비스에서 제공하는 계산 결과는 입력된 데이터를 바탕으로 한 추정치이며, 
                실제 수령액 및 세금은 개별 상황과 법령에 따라 달라질 수 있습니다. 
                본 서비스는 계산 결과에 대한 법적 책임을 지지 않습니다.
              </p>
            </div>
            
            {/* 저작권 정보 */}
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              <p className="font-medium">프리랜서 수익 최적화 계산기 © 2026</p>
              
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
