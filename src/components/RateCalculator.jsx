import { useEffect, useState } from 'react';
import { useRateStore } from '../store/useStore';
import * as Slider from '@radix-ui/react-slider';
import * as Collapsible from '@radix-ui/react-collapsible';
import { Calculator, DollarSign, Clock, TrendingUp, AlertCircle, ArrowRight, ChevronDown, Info } from 'lucide-react';

export default function RateCalculator({ onNavigate }) {
  const [showCalculationDetails, setShowCalculationDetails] = useState(false);
  const {
    targetNetIncome,
    monthlyFixedCosts,
    workingHoursPerWeek,
    workingWeeksPerYear,
    utilizationRate,
    vacationDays,
    includeVAT,
    recommendedHourlyRate,
    recommendedDailyRate,
    recommendedMonthlyRate,
    setTargetNetIncome,
    setMonthlyFixedCosts,
    setWorkingHoursPerWeek,
    setWorkingWeeksPerYear,
    setUtilizationRate,
    setVacationDays,
    setIncludeVAT,
    calculateRecommendedRate,
  } = useRateStore();

  // 값이 변경될 때마다 자동으로 재계산
  useEffect(() => {
    calculateRecommendedRate();
  }, [
    targetNetIncome,
    monthlyFixedCosts,
    workingHoursPerWeek,
    workingWeeksPerYear,
    utilizationRate,
    vacationDays,
    includeVAT,
    calculateRecommendedRate,
  ]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* 헤더 */}
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
            <Calculator className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            프리랜서 단가 계산기
          </h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
          목표 실수령액을 입력하면 권장 시급이 자동으로 계산됩니다
        </p>
      </div>

      {/* 입력 섹션 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 왼쪽: 수입 및 지출 */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 p-6 space-y-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            수입 & 지출
          </h2>

          {/* 목표 실수령액 */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">목표 연 실수령액 (만원 단위)</label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                value={targetNetIncome / 10000}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9.]/g, '');
                  if (value === '' || value === '.') {
                    setTargetNetIncome(0);
                  } else {
                    const num = parseFloat(value);
                    if (!isNaN(num)) setTargetNetIncome(num * 10000);
                  }
                }}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="0"
              />
              <span className="absolute right-4 top-3 text-gray-500 dark:text-gray-400 font-medium">만원</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              예: 5000만원 = 5000, 백만원 = 100, 만천원 = 1.1
            </p>
          </div>

          {/* 월 고정비 */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">월 고정비 (만원 단위)</label>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                value={monthlyFixedCosts / 10000}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9.]/g, '');
                  if (value === '' || value === '.') {
                    setMonthlyFixedCosts(0);
                  } else {
                    const num = parseFloat(value);
                    if (!isNaN(num)) setMonthlyFixedCosts(num * 10000);
                  }
                }}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="0"
              />
              <span className="absolute right-4 top-3 text-gray-500 dark:text-gray-400 font-medium">만원</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              사무실 임대료, 통신비, 보험료 등 (예: 100만원 = 100)
            </p>
          </div>

          {/* VAT 토글 */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-100 dark:border-blue-800/50">
            <div>
              <div className="font-bold text-gray-900 dark:text-white">부가세(VAT) 포함</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">10% VAT를 단가에 포함</div>
            </div>
            <button
              onClick={() => setIncludeVAT(!includeVAT)}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 shadow-inner ${
                includeVAT ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
                  includeVAT ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 오른쪽: 근무 시간 */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 dark:border-gray-700/50 p-6 space-y-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            근무 시간
          </h2>

          {/* 주당 근무 시간 */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">주당 근무 시간</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={workingHoursPerWeek}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value === '') {
                      setWorkingHoursPerWeek(0);
                    } else {
                      const num = parseInt(value);
                      if (!isNaN(num)) setWorkingHoursPerWeek(num);
                    }
                  }}
                  className="w-16 px-2 py-1 text-sm text-center border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <span className="text-sm font-bold">시간</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-5"
              value={[workingHoursPerWeek]}
              onValueChange={([value]) => setWorkingHoursPerWeek(value)}
              max={60}
              min={20}
              step={1}
            >
              <Slider.Track className="bg-gray-200 relative grow rounded-full h-2">
                <Slider.Range className="absolute bg-primary rounded-full h-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-5 h-5 bg-white border-2 border-primary rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary" />
            </Slider.Root>
            <p className="text-xs text-muted-foreground">일반적으로 30-40시간</p>
          </div>

          {/* 연간 근무 주수 */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">연간 근무 주수</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={workingWeeksPerYear}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value === '') {
                      setWorkingWeeksPerYear(0);
                    } else {
                      const num = parseInt(value);
                      if (!isNaN(num)) setWorkingWeeksPerYear(num);
                    }
                  }}
                  className="w-16 px-2 py-1 text-sm text-center border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <span className="text-sm font-bold">주</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-5"
              value={[workingWeeksPerYear]}
              onValueChange={([value]) => setWorkingWeeksPerYear(value)}
              max={52}
              min={40}
              step={1}
            >
              <Slider.Track className="bg-gray-200 relative grow rounded-full h-2">
                <Slider.Range className="absolute bg-primary rounded-full h-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-5 h-5 bg-white border-2 border-primary rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary" />
            </Slider.Root>
          </div>

          {/* 가동률 (핵심!) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">가동률 (Utilization Rate)</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={(utilizationRate * 100).toFixed(0)}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value === '') {
                      setUtilizationRate(0);
                    } else {
                      const num = parseInt(value);
                      if (!isNaN(num) && num <= 100) setUtilizationRate(num / 100);
                    }
                  }}
                  className="w-16 px-2 py-1 text-sm text-center border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <span className="text-sm font-bold">%</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-5"
              value={[utilizationRate * 100]}
              onValueChange={([value]) => setUtilizationRate(value / 100)}
              max={90}
              min={50}
              step={5}
            >
              <Slider.Track className="bg-gray-200 relative grow rounded-full h-2">
                <Slider.Range className="absolute bg-blue-500 rounded-full h-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-5 h-5 bg-white border-2 border-blue-500 rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </Slider.Root>
            <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
              <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                실제 청구 가능한 시간의 비율입니다. 회의, 영업, 관리 업무 등을 제외한 순수 작업 시간이 70%면 가동률은 70%입니다.
              </p>
            </div>
          </div>

          {/* 휴가 일수 */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">연간 휴가 일수</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={vacationDays}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value === '') {
                      setVacationDays(0);
                    } else {
                      const num = parseInt(value);
                      if (!isNaN(num)) setVacationDays(num);
                    }
                  }}
                  className="w-16 px-2 py-1 text-sm text-center border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <span className="text-sm font-bold">일</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-5"
              value={[vacationDays]}
              onValueChange={([value]) => setVacationDays(value)}
              max={30}
              min={0}
              step={1}
            >
              <Slider.Track className="bg-gray-200 relative grow rounded-full h-2">
                <Slider.Range className="absolute bg-primary rounded-full h-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-5 h-5 bg-white border-2 border-primary rounded-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary" />
            </Slider.Root>
          </div>
        </div>
      </div>

      {/* 결과 카드 */}
      <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white shadow-2xl overflow-hidden">
        {/* 배경 패턴 */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-white/20 backdrop-blur rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-bold">권장 단가</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* 시급 */}
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-105">
              <div className="text-sm opacity-90 mb-2 font-medium">시급</div>
              <div className="text-4xl font-extrabold mb-1">{formatCurrency(recommendedHourlyRate)}</div>
              <div className="text-xs opacity-75">시간당 요금</div>
            </div>

            {/* 일급 */}
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-105">
              <div className="text-sm opacity-90 mb-2 font-medium">일급 (8시간)</div>
              <div className="text-4xl font-extrabold mb-1">{formatCurrency(recommendedDailyRate)}</div>
              <div className="text-xs opacity-75">하루 8시간 근무</div>
            </div>

            {/* 월급 */}
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30 hover:bg-white/30 transition-all duration-300 hover:scale-105">
              <div className="text-sm opacity-90 mb-2 font-medium">월 단가</div>
              <div className="text-4xl font-extrabold mb-1">{formatCurrency(recommendedMonthlyRate)}</div>
              <div className="text-xs opacity-75">월 {workingHoursPerWeek * 4}시간 기준</div>
            </div>
          </div>

          {/* 설명 */}
          <div className="mt-6 p-5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
            <p className="text-sm leading-relaxed">
              💡 <strong>이 단가는</strong> 목표 실수령액 {formatCurrency(targetNetIncome)}을 달성하기 위해 필요한 최소 단가입니다. 
              사업소득세 3.3%와 {includeVAT ? 'VAT 10%가 포함' : 'VAT는 별도'}되어 있으며, 
              가동률 {(utilizationRate * 100).toFixed(0)}%를 반영했습니다.
            </p>
          </div>
        </div>
      </div>

      {/* 계산 과정 상세 설명 */}
      <Collapsible.Root open={showCalculationDetails} onOpenChange={setShowCalculationDetails}>
        <div className="bg-white dark:bg-gray-800 rounded-lg border">
          <Collapsible.Trigger className="w-full p-6 flex items-center justify-between hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold">계산 과정 자세히 보기</h3>
            </div>
            <ChevronDown 
              className={`w-5 h-5 transition-transform ${showCalculationDetails ? 'rotate-180' : ''}`}
            />
          </Collapsible.Trigger>
          
          <Collapsible.Content>
            <div className="px-6 pb-6 space-y-6">
              {/* Step 1 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-sm">1</div>
                  <h4 className="font-semibold text-lg">연간 필요 금액 계산</h4>
                </div>
                <div className="ml-10 space-y-2 text-sm">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">목표 실수령액</span>
                      <span className="font-mono font-semibold">{formatCurrency(targetNetIncome)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">+ 연간 고정비 (월 {formatCurrency(monthlyFixedCosts)} × 12)</span>
                      <span className="font-mono font-semibold">{formatCurrency(monthlyFixedCosts * 12)}</span>
                    </div>
                    <div className="border-t border-blue-200 dark:border-blue-800 mt-2 pt-2 flex justify-between items-center">
                      <span className="font-semibold">= 총 필요 금액 (세전)</span>
                      <span className="font-mono font-bold text-blue-600">{formatCurrency(targetNetIncome + monthlyFixedCosts * 12)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    실제로 손에 쥐려는 금액과 사업 운영에 필요한 고정비를 합산합니다.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-sm">2</div>
                  <h4 className="font-semibold text-lg">사업소득세 3.3% 역산</h4>
                </div>
                <div className="ml-10 space-y-2 text-sm">
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                    <div className="mb-2 text-xs text-muted-foreground">
                      공식: 필요 매출 = 총 필요 금액 ÷ (1 - 0.033)
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">총 필요 금액</span>
                      <span className="font-mono">{formatCurrency(targetNetIncome + monthlyFixedCosts * 12)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">÷ (1 - 0.033) = ÷ 0.967</span>
                      <span className="font-mono"></span>
                    </div>
                    <div className="border-t border-green-200 dark:border-green-800 mt-2 pt-2 flex justify-between items-center">
                      <span className="font-semibold">= 필요 매출 (세전)</span>
                      <span className="font-mono font-bold text-green-600">{formatCurrency((targetNetIncome + monthlyFixedCosts * 12) / 0.967)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    프리랜서는 보통 3.3% 사업소득세를 원천징수 당합니다. 
                    실수령액을 달성하려면 그만큼 더 많은 매출이 필요합니다.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              {includeVAT && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold text-sm">3</div>
                    <h4 className="font-semibold text-lg">부가가치세 10% 추가</h4>
                  </div>
                  <div className="ml-10 space-y-2 text-sm">
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded">
                      <div className="mb-2 text-xs text-muted-foreground">
                        공식: VAT 포함 금액 = 필요 매출 × 1.1
                      </div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-muted-foreground">필요 매출 (VAT 별도)</span>
                        <span className="font-mono">{formatCurrency((targetNetIncome + monthlyFixedCosts * 12) / 0.967)}</span>
                      </div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-muted-foreground">× 1.1 (10% VAT 포함)</span>
                        <span className="font-mono"></span>
                      </div>
                      <div className="border-t border-purple-200 dark:border-purple-800 mt-2 pt-2 flex justify-between items-center">
                        <span className="font-semibold">= 총 청구 금액 (VAT 포함)</span>
                        <span className="font-mono font-bold text-purple-600">{formatCurrency(((targetNetIncome + monthlyFixedCosts * 12) / 0.967) * 1.1)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      부가세는 고객이 부담하는 세금입니다. VAT를 포함하면 청구 금액이 높아집니다.
                    </p>
                  </div>
                </div>
              )}

              {/* Step 4 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-sm">{includeVAT ? '4' : '3'}</div>
                  <h4 className="font-semibold text-lg">실제 청구 가능 시간 계산</h4>
                </div>
                <div className="ml-10 space-y-2 text-sm">
                  <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">주당 근무 시간</span>
                      <span className="font-mono font-semibold">{workingHoursPerWeek}시간</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">× 연간 근무 주수</span>
                      <span className="font-mono font-semibold">{workingWeeksPerYear}주</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">= 총 가능 시간</span>
                      <span className="font-mono">{workingHoursPerWeek * workingWeeksPerYear}시간</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">× 가동률 {(utilizationRate * 100).toFixed(0)}%</span>
                      <span className="font-mono"></span>
                    </div>
                    <div className="border-t border-orange-200 dark:border-orange-800 mt-2 pt-2 flex justify-between items-center">
                      <span className="font-semibold">= 실제 청구 가능 시간</span>
                      <span className="font-mono font-bold text-orange-600">{Math.round(workingHoursPerWeek * workingWeeksPerYear * utilizationRate)}시간</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    가동률은 영업, 휴식, 행정 업무 등으로 실제 청구 가능한 시간의 비율입니다. 
                    일반적으로 70-80%가 적정합니다.
                  </p>
                </div>
              </div>

              {/* Step 5 - Final */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center font-bold text-sm">{includeVAT ? '5' : '4'}</div>
                  <h4 className="font-semibold text-lg">최종 시급 계산</h4>
                </div>
                <div className="ml-10 space-y-2 text-sm">
                  <div className="p-4 bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 rounded-lg border-2 border-red-200 dark:border-red-800">
                    <div className="mb-2 text-xs font-semibold text-red-700 dark:text-red-300">
                      최종 공식: 권장 시급 = 총 청구 금액 ÷ 청구 가능 시간
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">총 청구 금액</span>
                      <span className="font-mono">{formatCurrency(includeVAT ? ((targetNetIncome + monthlyFixedCosts * 12) / 0.967) * 1.1 : (targetNetIncome + monthlyFixedCosts * 12) / 0.967)}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-muted-foreground">÷ 청구 가능 시간</span>
                      <span className="font-mono">{Math.round(workingHoursPerWeek * workingWeeksPerYear * utilizationRate)}시간</span>
                    </div>
                    <div className="border-t-2 border-red-300 dark:border-red-700 mt-3 pt-3 flex justify-between items-center">
                      <span className="font-bold text-lg">= 권장 시급</span>
                      <span className="font-mono font-bold text-2xl text-red-600 dark:text-red-400">{formatCurrency(recommendedHourlyRate)}</span>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                    <p className="text-xs font-semibold mb-2">📊 추가 계산 결과</p>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">일급 (8시간)</span>
                        <span className="font-mono font-semibold">{formatCurrency(recommendedDailyRate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">월 단가 (주 4회, {workingHoursPerWeek}h)</span>
                        <span className="font-mono font-semibold">{formatCurrency(recommendedMonthlyRate)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground italic">
                    💡 이 계산은 목표 수익을 달성하기 위한 <strong>최소 단가</strong>입니다. 
                    시장 상황, 경력, 전문성에 따라 더 높은 단가를 책정할 수 있습니다.
                  </p>
                </div>
              </div>
            </div>
          </Collapsible.Content>
        </div>
      </Collapsible.Root>

      {/* 주의사항 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-orange-200 dark:border-orange-800 p-6">
        <h3 className="text-lg font-semibold text-orange-800 dark:text-orange-200 mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          안내 및 주의사항
        </h3>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <li className="flex items-start gap-2">
            <span className="text-orange-500 mt-1">•</span>
            <span>본 결과는 프리랜서 비즈니스 의사결정을 돕기 위한 <strong>참고 자료</strong>입니다.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 mt-1">•</span>
            <span>정확한 세무 및 회계 상담은 반드시 <strong>전문 세무사나 회계사</strong>에게 확인하시기 바랍니다.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 mt-1">•</span>
            <span>계산기에 포함된 세율(3.3%, 10% 등)은 사용자 설정값이며, 최신 법령과 차이가 있을 수 있습니다.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-orange-500 mt-1">•</span>
            <span>본 서비스 사용으로 인한 비즈니스적 손익 및 법적 분쟁에 대해 개발자는 어떠한 책임도 지지 않습니다.</span>
          </li>
        </ul>
      </div>

      {/* 다음 단계 버튼 */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={() => onNavigate('estimator')}
          className="group flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-xl hover:shadow-2xl font-bold text-lg hover:scale-105 active:scale-95"
        >
          프로젝트 견적 작성하기
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform duration-300" />
        </button>
      </div>
    </div>
  );
}
