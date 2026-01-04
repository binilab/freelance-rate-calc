import { useState } from 'react';
import { useEstimateStore, projectTemplates } from '../store/useStore';
import { useRateStore } from '../store/useStore';
import { FileText, Plus, Trash2, ChevronDown, AlertTriangle, ArrowRight, ArrowLeft } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';

export default function ProjectEstimator({ onNavigate }) {
  const {
    currentEstimate,
    estimateItems,
    setEstimateInfo,
    addEstimateItem,
    updateEstimateItem,
    removeEstimateItem,
    getTotalHours,
    getTotalHoursWithCommunication,
    calculateTotal,
    applyTemplate,
  } = useEstimateStore();

  const { recommendedHourlyRate } = useRateStore();

  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [customHourlyRate, setCustomHourlyRate] = useState(recommendedHourlyRate || 50000);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const baseHours = getTotalHours();
  const totalHours = getTotalHoursWithCommunication();
  const { subtotal, discount, finalAmount } = calculateTotal(customHourlyRate);

  const handleTemplateSelect = (template) => {
    applyTemplate(template);
    setShowTemplateDialog(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-8">
      {/* 헤더 */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <FileText className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold">공수 기반 견적기</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          프로젝트 항목을 추가하고 난이도를 조정하여 정확한 견적을 산출하세요
        </p>
      </div>

      {/* 기본 정보 입력 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border p-6 space-y-4">
        <h2 className="text-xl font-semibold">견적서 기본 정보</h2>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">프로젝트 제목</label>
            <input
              type="text"
              value={currentEstimate.title}
              onChange={(e) => setEstimateInfo({ title: e.target.value })}
              placeholder="예: 쇼핑몰 웹사이트 구축"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">클라이언트명</label>
            <input
              type="text"
              value={currentEstimate.clientName}
              onChange={(e) => setEstimateInfo({ clientName: e.target.value })}
              placeholder="예: (주)ABC 컴퍼니"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">프로젝트 설명</label>
          <textarea
            value={currentEstimate.projectDescription}
            onChange={(e) => setEstimateInfo({ projectDescription: e.target.value })}
            placeholder="프로젝트에 대한 간단한 설명을 입력하세요"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">시급 설정</label>
          <div className="flex gap-4 items-center">
            <input
              type="text"
              inputMode="numeric"
              value={customHourlyRate}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                if (value === '') {
                  setCustomHourlyRate(0);
                } else {
                  const num = parseInt(value);
                  if (!isNaN(num)) setCustomHourlyRate(num);
                }
              }}
              className="w-48 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="0"
            />
            <span className="text-muted-foreground">원/시간</span>
            {recommendedHourlyRate > 0 && (
              <button
                onClick={() => setCustomHourlyRate(recommendedHourlyRate)}
                className="text-sm text-blue-600 hover:underline"
              >
                권장 시급 적용 ({formatCurrency(recommendedHourlyRate)})
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            커뮤니케이션 비용
            <span className="text-xs text-muted-foreground">(회의, 검토, 수정 요청 등)</span>
          </label>
          <div className="flex gap-4 items-center">
            <input
              type="text"
              inputMode="decimal"
              value={(currentEstimate.communicationRate * 100).toFixed(0)}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9.]/g, '');
                if (value === '') {
                  setEstimateInfo({ communicationRate: 0 });
                } else {
                  const num = parseFloat(value);
                  if (!isNaN(num)) setEstimateInfo({ communicationRate: num / 100 });
                }
              }}
              className="w-24 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="15"
            />
            <span className="text-muted-foreground">%</span>
            <span className="text-xs text-muted-foreground">
              (작업 시간에 자동 추가됨)
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            💡 프로젝트 진행 중 발생하는 커뮤니케이션 오버헤드를 반영합니다. 일반적으로 10-20% 권장
          </p>
        </div>
      </div>

      {/* 템플릿 선택 */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">작업 항목</h2>
        <Dialog.Root open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
          <Dialog.Trigger asChild>
            <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors flex items-center gap-2">
              <ChevronDown className="w-4 h-4" />
              템플릿에서 불러오기
            </button>
          </Dialog.Trigger>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/50" />
            <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <Dialog.Title className="text-2xl font-bold mb-4">템플릿 선택</Dialog.Title>
              
              <div className="space-y-3">
                {projectTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    className="w-full text-left p-4 border rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-semibold text-lg">{template.templateName}</div>
                        <div className="text-sm text-muted-foreground">{template.description}</div>
                      </div>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">
                        {template.category}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {template.defaultItems.length}개 항목 포함
                    </div>
                  </button>
                ))}
              </div>

              <Dialog.Close asChild>
                <button className="mt-4 w-full px-4 py-2 bg-muted rounded-md hover:bg-muted/80">
                  닫기
                </button>
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      {/* 작업 항목 테이블 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">항목명</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">기본 시간</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">난이도</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">리스크</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">최종 시간</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">금액</th>
                <th className="px-4 py-3 text-center text-sm font-semibold">삭제</th>
              </tr>
            </thead>
            <tbody>
              {estimateItems.map((item, index) => {
                const finalHours = (item.baseHours * item.difficultyMultiplier * item.riskBuffer).toFixed(1);
                const itemTotal = finalHours * customHourlyRate;

                return (
                  <tr key={item.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-muted/30'}>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={item.itemName}
                        onChange={(e) => updateEstimateItem(item.id, { itemName: e.target.value })}
                        placeholder="작업 항목명"
                        className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={item.baseHours}
                        onChange={(e) => updateEstimateItem(item.id, { baseHours: Number(e.target.value) })}
                        className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        step="0.5"
                        min="0"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <select
                          value={item.customDifficulty ? 'custom' : String(item.difficultyMultiplier)}
                          onChange={(e) => {
                            if (e.target.value === 'custom') {
                              updateEstimateItem(item.id, { customDifficulty: true, difficultyMultiplier: 1.0 });
                            } else {
                              updateEstimateItem(item.id, { customDifficulty: false, difficultyMultiplier: Number(e.target.value) });
                            }
                          }}
                          className="w-32 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="0.8">쉬움 (0.8x)</option>
                          <option value="1">보통 (1.0x)</option>
                          <option value="1.2">어려움 (1.2x)</option>
                          <option value="1.5">매우 어려움 (1.5x)</option>
                          <option value="custom">사용자 입력</option>
                        </select>
                        {item.customDifficulty && (
                          <input
                            type="text"
                            inputMode="decimal"
                            value={item.difficultyMultiplier}
                            onChange={(e) => {
                              const val = e.target.value;
                              // 빈 문자열, 숫자, 소수점만 허용
                              if (val === '' || /^\d*\.?\d*$/.test(val)) {
                                // 문자열 그대로 저장 (소수점 입력 중에도 유지)
                                updateEstimateItem(item.id, { difficultyMultiplier: val });
                              }
                            }}
                            onBlur={(e) => {
                              // blur 시 최종 검증 및 숫자로 변환
                              const val = e.target.value;
                              const num = parseFloat(val);
                              if (isNaN(num) || num <= 0) {
                                updateEstimateItem(item.id, { difficultyMultiplier: 1.0 });
                              } else {
                                updateEstimateItem(item.id, { difficultyMultiplier: num });
                              }
                            }}
                            placeholder="배수 입력 (예: 1.3)"
                            className="w-32 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <select
                          value={item.customRisk ? 'custom' : String(item.riskBuffer)}
                          onChange={(e) => {
                            if (e.target.value === 'custom') {
                              updateEstimateItem(item.id, { customRisk: true, riskBuffer: 1.0 });
                            } else {
                              updateEstimateItem(item.id, { customRisk: false, riskBuffer: Number(e.target.value) });
                            }
                          }}
                          className="w-32 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="1">없음 (1.0x)</option>
                          <option value="1.1">낮음 (1.1x)</option>
                          <option value="1.2">중간 (1.2x)</option>
                          <option value="1.3">높음 (1.3x)</option>
                          <option value="custom">사용자 입력</option>
                        </select>
                        {item.customRisk && (
                          <input
                            type="text"
                            inputMode="decimal"
                            value={item.riskBuffer}
                            onChange={(e) => {
                              const val = e.target.value;
                              // 빈 문자열, 숫자, 소수점만 허용
                              if (val === '' || /^\d*\.?\d*$/.test(val)) {
                                // 문자열 그대로 저장 (소수점 입력 중에도 유지)
                                updateEstimateItem(item.id, { riskBuffer: val });
                              }
                            }}
                            onBlur={(e) => {
                              // blur 시 최종 검증 및 숫자로 변환
                              const val = e.target.value;
                              const num = parseFloat(val);
                              if (isNaN(num) || num <= 0) {
                                updateEstimateItem(item.id, { riskBuffer: 1.0 });
                              } else {
                                updateEstimateItem(item.id, { riskBuffer: num });
                              }
                            }}
                            placeholder="배수 입력 (예: 1.15)"
                            className="w-32 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{finalHours}h</td>
                    <td className="px-4 py-3 text-sm font-medium">{formatCurrency(itemTotal)}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => removeEstimateItem(item.id)}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 항목 추가 버튼 */}
        <div className="p-4 border-t">
          <button
            onClick={() => addEstimateItem({
              itemName: '새 작업 항목',
              baseHours: 8,
              difficultyMultiplier: 1.0,
              riskBuffer: 1.1,
            })}
            className="w-full px-4 py-2 border-2 border-dashed border-primary/30 rounded-md text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            항목 추가
          </button>
        </div>
      </div>

      {/* 견적 요약 */}
      <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">견적 요약</h2>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span>기본 공수</span>
            <span className="font-semibold">{baseHours.toFixed(1)}시간</span>
          </div>
          <div className="flex justify-between items-center">
            <span>커뮤니케이션 비용 (+{(currentEstimate.communicationRate * 100).toFixed(0)}%)</span>
            <span className="font-semibold">{(totalHours - baseHours).toFixed(1)}시간</span>
          </div>
          <div className="flex justify-between items-center text-lg">
            <span className="font-semibold">총 공수</span>
            <span className="font-bold">{totalHours.toFixed(1)}시간</span>
          </div>

          <div className="h-px bg-white/30 my-4" />

          <div className="flex justify-between items-center">
            <span>시급</span>
            <span className="font-semibold">{formatCurrency(customHourlyRate)}</span>
          </div>
          <div className="flex justify-between items-center text-lg">
            <span className="font-semibold">소계</span>
            <span className="font-bold">{formatCurrency(subtotal)}</span>
          </div>

          {/* 할인 */}
          <div className="p-4 bg-white/10 backdrop-blur rounded-md space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={currentEstimate.discountLabel}
                onChange={(e) => setEstimateInfo({ discountLabel: e.target.value })}
                placeholder="할인 라벨 (예: 첫 거래 할인)"
                className="flex-1 px-3 py-2 bg-white/20 border border-white/30 rounded-md text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <input
                type="number"
                value={currentEstimate.discountAmount}
                onChange={(e) => setEstimateInfo({ discountAmount: Number(e.target.value) })}
                placeholder="할인 금액"
                className="w-32 px-3 py-2 bg-white/20 border border-white/30 rounded-md text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                step="10000"
              />
            </div>
            {currentEstimate.discountAmount > 0 && (
              <div className="flex justify-between text-sm">
                <span>{currentEstimate.discountLabel || '할인'}</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
          </div>

          <div className="h-px bg-white/30 my-4" />

          <div className="flex justify-between items-center text-2xl">
            <span className="font-bold">최종 금액</span>
            <span className="font-bold">{formatCurrency(finalAmount)}</span>
          </div>
        </div>
      </div>

      {/* 견적서 주의사항 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800 p-6">
        <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          견적서 비고 및 주의사항
        </h3>
        <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
            <p className="font-semibold mb-1">📋 본 견적서는 가견적서입니다</p>
            <p className="text-xs">
              최종 계약 체결 시 업무 범위와 조건에 따라 금액이 변동될 수 있습니다.
            </p>
          </div>
          
          <ul className="space-y-2 ml-2">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">•</span>
              <span>본 견적은 프로젝트 초기 협의를 위한 참고 자료이며, 법적 구속력이 없습니다.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">•</span>
              <span>최종 계약 시 업무 범위, 일정, 난이도 등의 재평가를 거쳐 금액이 조정될 수 있습니다.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">•</span>
              <span>정확한 세무 처리는 세무 전문가와 상담하시기 바랍니다.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* 페이지 네비게이션 버튼 */}
      <div className="flex justify-between items-center mt-8 gap-4">
        <button
          onClick={() => onNavigate('calculator')}
          className="group flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 font-semibold hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
          단가 계산기로
        </button>
        <button
          onClick={() => onNavigate('profitability')}
          className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-xl hover:shadow-2xl font-bold text-lg hover:scale-105 active:scale-95"
        >
          수익성 분석하기
          <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform duration-300" />
        </button>
      </div>
    </div>
  );
}
