import { useEffect } from 'react';
import { useRateStore } from '../store/useStore';
import * as Slider from '@radix-ui/react-slider';
import { Calculator, DollarSign, Clock, TrendingUp, AlertCircle, ArrowRight } from 'lucide-react';

export default function RateCalculator({ onNavigate }) {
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
    <div className="w-full max-w-6xl mx-auto p-6 space-y-8">
      {/* 헤더 */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Calculator className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold">프리랜서 단가 계산기</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          목표 실수령액을 입력하면 권장 시급이 자동으로 계산됩니다
        </p>
      </div>

      {/* 입력 섹션 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 왼쪽: 수입 및 지출 */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border p-6 space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            수입 & 지출
          </h2>

          {/* 목표 실수령액 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">목표 연 실수령액 (만원 단위)</label>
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
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
              <span className="absolute right-3 top-2 text-muted-foreground">만원</span>
            </div>
            <p className="text-xs text-muted-foreground">
              예: 5000만원 = 5000, 백만원 = 100, 만천원 = 1.1
            </p>
          </div>

          {/* 월 고정비 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">월 고정비 (만원 단위)</label>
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
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
              <span className="absolute right-3 top-2 text-muted-foreground">만원</span>
            </div>
            <p className="text-xs text-muted-foreground">
              사무실 임대료, 통신비, 보험료 등 (예: 100만원 = 100)
            </p>
          </div>

          {/* VAT 토글 */}
          <div className="flex items-center justify-between p-4 bg-muted rounded-md">
            <div>
              <div className="font-medium">부가세(VAT) 포함</div>
              <div className="text-xs text-muted-foreground">10% VAT를 단가에 포함</div>
            </div>
            <button
              onClick={() => setIncludeVAT(!includeVAT)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                includeVAT ? 'bg-primary' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  includeVAT ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 오른쪽: 근무 시간 */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border p-6 space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Clock className="w-5 h-5" />
            근무 시간
          </h2>

          {/* 주당 근무 시간 */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">주당 근무 시간</label>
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
                  className="w-16 px-2 py-1 text-sm text-center border rounded focus:outline-none focus:ring-1 focus:ring-primary"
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
                  className="w-16 px-2 py-1 text-sm text-center border rounded focus:outline-none focus:ring-1 focus:ring-primary"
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
                  className="w-16 px-2 py-1 text-sm text-center border rounded focus:outline-none focus:ring-1 focus:ring-primary"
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
                  className="w-16 px-2 py-1 text-sm text-center border rounded focus:outline-none focus:ring-1 focus:ring-primary"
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
      <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-8 text-white">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6" />
          <h2 className="text-2xl font-bold">권장 단가</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* 시급 */}
          <div className="bg-white/10 backdrop-blur rounded-lg p-6">
            <div className="text-sm opacity-90 mb-2">시급</div>
            <div className="text-3xl font-bold">{formatCurrency(recommendedHourlyRate)}</div>
            <div className="text-xs opacity-75 mt-2">시간당 요금</div>
          </div>

          {/* 일급 */}
          <div className="bg-white/10 backdrop-blur rounded-lg p-6">
            <div className="text-sm opacity-90 mb-2">일급 (8시간 기준)</div>
            <div className="text-3xl font-bold">{formatCurrency(recommendedDailyRate)}</div>
            <div className="text-xs opacity-75 mt-2">하루 8시간 근무</div>
          </div>

          {/* 월급 */}
          <div className="bg-white/10 backdrop-blur rounded-lg p-6">
            <div className="text-sm opacity-90 mb-2">월 단가 (주 4회 기준)</div>
            <div className="text-3xl font-bold">{formatCurrency(recommendedMonthlyRate)}</div>
            <div className="text-xs opacity-75 mt-2">월 {workingHoursPerWeek * 4}시간 기준</div>
          </div>
        </div>

        {/* 설명 */}
        <div className="mt-6 p-4 bg-white/10 backdrop-blur rounded-md">
          <p className="text-sm">
            💡 <strong>이 단가는</strong> 목표 실수령액 {formatCurrency(targetNetIncome)}을 달성하기 위해 필요한 최소 단가입니다. 
            사업소득세 3.3%와 {includeVAT ? 'VAT 10%가 포함' : 'VAT는 별도'}되어 있으며, 
            가동률 {(utilizationRate * 100).toFixed(0)}%를 반영했습니다.
          </p>
        </div>
      </div>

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
          className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-lg hover:shadow-xl font-semibold text-lg"
        >
          프로젝트 견적 작성하기
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
