import { create } from 'zustand';

// 단가 계산기 Store
export const useRateStore = create((set, get) => ({
      // 기본 설정
      targetNetIncome: 50000000, // 목표 실수령액 (연)
      monthlyFixedCosts: 1000000, // 월 고정비
      workingHoursPerWeek: 35, // 주당 근무 시간
      workingWeeksPerYear: 48, // 연간 근무 주수
      utilizationRate: 0.70, // 가동률 (70%)
      vacationDays: 10, // 휴가 일수
      
      // 세금 설정
      taxRate: 0.033, // 3.3% 사업소득세
      includeVAT: true, // VAT 포함 여부
      vatRate: 0.10, // 10% VAT
      
      // 계산된 결과
      recommendedHourlyRate: 0,
      recommendedDailyRate: 0,
      recommendedMonthlyRate: 0,
      
      // Actions
      setTargetNetIncome: (value) => set({ targetNetIncome: value }),
      setMonthlyFixedCosts: (value) => set({ monthlyFixedCosts: value }),
      setWorkingHoursPerWeek: (value) => set({ workingHoursPerWeek: value }),
      setWorkingWeeksPerYear: (value) => set({ workingWeeksPerYear: value }),
      setUtilizationRate: (value) => set({ utilizationRate: value }),
      setVacationDays: (value) => set({ vacationDays: value }),
      setTaxRate: (value) => set({ taxRate: value }),
      setIncludeVAT: (value) => set({ includeVAT: value }),
      
      // 역산 알고리즘: 목표 실수령액 → 권장 시급
      calculateRecommendedRate: () => {
        const state = get();
        
        // 1. 연간 총 필요 금액 = 목표 실수령액 + (월 고정비 * 12)
        const annualFixedCosts = state.monthlyFixedCosts * 12;
        const totalNeededBeforeTax = state.targetNetIncome + annualFixedCosts;
        
        // 2. 세금을 고려한 필요 매출
        // 실수령액 = 매출 - (매출 * 세율)
        // 실수령액 = 매출 * (1 - 세율)
        // 매출 = 실수령액 / (1 - 세율)
        const requiredRevenue = totalNeededBeforeTax / (1 - state.taxRate);
        
        // 3. VAT 처리
        let revenueWithVAT = requiredRevenue;
        if (state.includeVAT) {
          // VAT 포함 금액 = 공급가액 * (1 + VAT율)
          revenueWithVAT = requiredRevenue * (1 + state.vatRate);
        }
        
        // 4. 실제 청구 가능 시간 계산 (가동률 반영)
        const totalPossibleHours = state.workingHoursPerWeek * state.workingWeeksPerYear;
        const billableHours = totalPossibleHours * state.utilizationRate;
        
        // 5. 권장 시급 = 필요 매출 / 청구 가능 시간
        const hourlyRate = Math.round(revenueWithVAT / billableHours);
        
        // 6. 일/월 단가 계산
        const dailyRate = Math.round(hourlyRate * 8); // 하루 8시간 기준
        const monthlyRate = Math.round(hourlyRate * state.workingHoursPerWeek * 4); // 월 4주 기준
        
        set({
          recommendedHourlyRate: hourlyRate,
          recommendedDailyRate: dailyRate,
          recommendedMonthlyRate: monthlyRate,
        });
      },
      
      // 역산 기능: 예산 → 투입 가능 시간
      calculateMaxHoursFromBudget: (budget) => {
        const state = get();
        let netBudget = budget;
        
        // VAT 제거
        if (state.includeVAT) {
          netBudget = budget / (1 + state.vatRate);
        }
        
        // 세금 제거
        const afterTax = netBudget * (1 - state.taxRate);
        
        // 시급으로 나누기
        const maxHours = afterTax / state.recommendedHourlyRate;
        
        return Math.floor(maxHours);
      },
    }));

// 견적서 Store
export const useEstimateStore = create((set, get) => ({
  // 현재 견적서 정보
  currentEstimate: {
    id: null,
    title: '',
    clientName: '',
    projectDescription: '',
    items: [],
    discountLabel: '',
    discountAmount: 0,
    communicationRate: 0.15, // 커뮤니케이션 비용 비율 (기본 15%)
  },
  
  // 견적 항목들
  estimateItems: [],
  
  // 템플릿
  selectedTemplate: null,
  
  // Actions
  setEstimateInfo: (info) => set((state) => ({
    currentEstimate: { ...state.currentEstimate, ...info }
  })),
  
  addEstimateItem: (item) => set((state) => ({
    estimateItems: [...state.estimateItems, {
      id: Date.now(),
      category: '',
      itemName: '',
      description: '',
      baseHours: 0,
      difficultyMultiplier: 1.0,
      riskBuffer: 1.1,
      ...item,
    }]
  })),
  
  updateEstimateItem: (id, updates) => set((state) => ({
    estimateItems: state.estimateItems.map(item => 
      item.id === id ? { ...item, ...updates } : item
    )
  })),
  
  removeEstimateItem: (id) => set((state) => ({
    estimateItems: state.estimateItems.filter(item => item.id !== id)
  })),
  
  clearEstimateItems: () => set({ estimateItems: [] }),
  
  // 총 공수 계산
  getTotalHours: () => {
    const state = get();
    return state.estimateItems.reduce((total, item) => {
      const finalHours = item.baseHours * item.difficultyMultiplier * item.riskBuffer;
      return total + finalHours;
    }, 0);
  },
  
  // 커뮤니케이션 비용 추가
  getTotalHoursWithCommunication: () => {
    const state = get();
    const baseHours = state.getTotalHours();
    const communicationRate = state.currentEstimate.communicationRate || 0.15;
    return baseHours * (1 + communicationRate);
  },
  
  // 총 금액 계산
  calculateTotal: (hourlyRate) => {
    const state = get();
    const totalHours = state.getTotalHoursWithCommunication();
    const subtotal = totalHours * hourlyRate;
    const discount = state.currentEstimate.discountAmount || 0;
    return {
      totalHours,
      subtotal,
      discount,
      finalAmount: subtotal - discount,
    };
  },
  
  // 템플릿 적용
  applyTemplate: (template) => {
    set({
      selectedTemplate: template,
      estimateItems: template.defaultItems.map((item, index) => ({
        id: Date.now() + index,
        category: template.category,
        itemName: item.name,
        description: item.description || '',
        baseHours: item.base_hours,
        difficultyMultiplier: item.difficulty_multiplier || 1.0,
        riskBuffer: 1.1,
      })),
    });
  },
  
  // 견적서 초기화
  resetEstimate: () => set({
    currentEstimate: {
      id: null,
      title: '',
      clientName: '',
      projectDescription: '',
      items: [],
      discountLabel: '',
      discountAmount: 0,
    },
    estimateItems: [],
    selectedTemplate: null,
  }),
}));

// 프로젝트 템플릿 데이터
export const projectTemplates = [
  {
    id: 1,
    category: '웹개발',
    templateName: '기본 웹사이트',
    description: '중소기업 홍보용 웹사이트',
    defaultItems: [
      { name: '메인 페이지 개발', base_hours: 16, difficulty_multiplier: 1.0 },
      { name: '소개 페이지', base_hours: 8, difficulty_multiplier: 0.8 },
      { name: '제품/서비스 페이지', base_hours: 12, difficulty_multiplier: 1.0 },
      { name: '문의 폼', base_hours: 6, difficulty_multiplier: 0.9 },
      { name: '반응형 디자인 적용', base_hours: 10, difficulty_multiplier: 1.2 },
      { name: 'SEO 최적화', base_hours: 8, difficulty_multiplier: 1.1 },
    ],
  },
  {
    id: 2,
    category: '웹개발',
    templateName: 'SaaS 대시보드',
    description: '관리자 및 사용자 대시보드',
    defaultItems: [
      { name: '로그인/회원가입', base_hours: 16, difficulty_multiplier: 1.2 },
      { name: '대시보드 메인', base_hours: 24, difficulty_multiplier: 1.3 },
      { name: '데이터 시각화', base_hours: 20, difficulty_multiplier: 1.4 },
      { name: '사용자 관리', base_hours: 16, difficulty_multiplier: 1.2 },
      { name: '설정 페이지', base_hours: 12, difficulty_multiplier: 1.0 },
      { name: 'API 연동', base_hours: 20, difficulty_multiplier: 1.5 },
    ],
  },
  {
    id: 3,
    category: '디자인',
    templateName: 'UI/UX 디자인',
    description: '웹/앱 UI/UX 디자인',
    defaultItems: [
      { name: '사용자 리서치', base_hours: 16, difficulty_multiplier: 1.0 },
      { name: '와이어프레임', base_hours: 12, difficulty_multiplier: 0.9 },
      { name: '디자인 시스템 구축', base_hours: 20, difficulty_multiplier: 1.3 },
      { name: '주요 화면 디자인', base_hours: 32, difficulty_multiplier: 1.2 },
      { name: '프로토타이핑', base_hours: 16, difficulty_multiplier: 1.1 },
      { name: '사용자 테스트', base_hours: 12, difficulty_multiplier: 1.0 },
    ],
  },
  {
    id: 4,
    category: '영상',
    templateName: '홍보 영상 제작',
    description: '기업/제품 홍보 영상',
    defaultItems: [
      { name: '기획 및 스크립트', base_hours: 12, difficulty_multiplier: 1.0 },
      { name: '스토리보드', base_hours: 8, difficulty_multiplier: 0.9 },
      { name: '촬영 (1일)', base_hours: 8, difficulty_multiplier: 1.2 },
      { name: '편집', base_hours: 20, difficulty_multiplier: 1.3 },
      { name: '컬러 그레이딩', base_hours: 8, difficulty_multiplier: 1.2 },
      { name: '사운드 디자인', base_hours: 6, difficulty_multiplier: 1.0 },
    ],
  },
  {
    id: 5,
    category: '마케팅',
    templateName: '디지털 마케팅',
    description: 'SNS 및 온라인 마케팅',
    defaultItems: [
      { name: '마케팅 전략 수립', base_hours: 16, difficulty_multiplier: 1.2 },
      { name: 'SNS 콘텐츠 기획 (월)', base_hours: 12, difficulty_multiplier: 1.0 },
      { name: '콘텐츠 제작 (월 12개)', base_hours: 24, difficulty_multiplier: 1.1 },
      { name: '광고 운영 관리', base_hours: 16, difficulty_multiplier: 1.2 },
      { name: '성과 분석 리포트', base_hours: 8, difficulty_multiplier: 1.0 },
    ],
  },
];
