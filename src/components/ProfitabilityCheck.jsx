import { useRateStore, useEstimateStore } from '../store/useStore';
import { AlertTriangle, TrendingDown, DollarSign, Clock, ArrowLeft } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';

export default function ProfitabilityCheck({ onNavigate }) {
  const { recommendedHourlyRate, calculateMaxHoursFromBudget } = useRateStore();
  const { getTotalHoursWithCommunication, calculateTotal } = useEstimateStore();

  const totalHours = getTotalHoursWithCommunication();
  const estimateWithRecommendedRate = totalHours * recommendedHourlyRate;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // 권장 단가가 설정되지 않았거나 견적 항목이 없으면 표시 안 함
  if (recommendedHourlyRate === 0 || totalHours === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg border p-6 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="w-6 h-6 text-orange-500" />
          <h2 className="text-2xl font-bold">수익성 분석</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* 권장 단가 기준 금액 */}
          <div className="space-y-3">
            <div className="text-sm text-muted-foreground">나의 권장 단가 기준</div>
            <div className="text-3xl font-bold text-green-600">
              {formatCurrency(estimateWithRecommendedRate)}
            </div>
            <div className="text-sm text-muted-foreground">
              {totalHours.toFixed(1)}시간 × {formatCurrency(recommendedHourlyRate)}
            </div>
          </div>

          {/* 현재 견적 비교 정보는 부모 컴포넌트에서 전달받아야 함 */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-md">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-blue-500 mt-1 flex-shrink-0" />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                <p className="font-semibold mb-2">💡 수익성 체크</p>
                <p>
                  현재 프로젝트를 권장 단가로 진행할 경우, 위 금액이 적정 견적입니다. 
                  만약 클라이언트 예산이 이보다 낮다면 범위를 줄이거나 단가를 재협상하세요.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 역산 계산기 */}
        <BudgetReverseCalculator />
      </div>
    </div>
  );
}

// 예산 역산 계산기 컴포넌트
function BudgetReverseCalculator() {
  const { recommendedHourlyRate, calculateMaxHoursFromBudget } = useRateStore();
  const [budget, setBudget] = React.useState(5000000);
  const [maxHours, setMaxHours] = React.useState(0);

  React.useEffect(() => {
    if (budget && recommendedHourlyRate > 0) {
      const hours = calculateMaxHoursFromBudget(budget);
      setMaxHours(hours);
    }
  }, [budget, recommendedHourlyRate, calculateMaxHoursFromBudget]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      minimumFractionDigits: 0,
    }).format(value);
  };

  if (recommendedHourlyRate === 0) return null;

  return (
    <div className="mt-6 p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
      <div className="flex items-center gap-2 mb-4">
        <DollarSign className="w-5 h-5 text-purple-600" />
        <h3 className="text-lg font-semibold">예산 역산 계산기</h3>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium mb-2 block">클라이언트 예산</label>
          <div className="flex gap-3 items-center">
            <input
              type="text"
              inputMode="numeric"
              value={budget}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                if (value === '') {
                  setBudget(0);
                } else {
                  const num = parseInt(value);
                  if (!isNaN(num)) setBudget(num);
                }
              }}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="0"
            />
            <span className="text-muted-foreground">원</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-gray-800 rounded-md">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">나의 단가 기준 투입 가능 시간</div>
              <div className="text-2xl font-bold text-purple-600 mt-1">
                {maxHours}시간
              </div>
            </div>
            <Clock className="w-8 h-8 text-purple-400" />
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            예산 {formatCurrency(budget)}으로는 최대 {maxHours}시간을 투입할 수 있습니다. 
            이를 초과하면 목표 수익을 달성할 수 없습니다.
          </div>
        </div>
      </div>

      {/* 페이지 네비게이션 버튼 */}
      <div className="flex justify-start mt-8">
        <button
          onClick={() => onNavigate('estimator')}
          className="group flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 font-semibold hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
          프로젝트 견적으로
        </button>
      </div>
    </div>
  );
}

// React import 추가
import React from 'react';
