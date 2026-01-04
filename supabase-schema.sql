-- =============================================
-- Supabase Database Schema for Freelance Rate Calculator
-- =============================================

-- 1. User Profiles Table
-- 사용자의 기본 설정 정보 저장
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- 근무 시간 설정
  working_hours_per_week DECIMAL(5,2) DEFAULT 35.0,
  working_weeks_per_year INTEGER DEFAULT 48,
  
  -- 가동률 (Utilization Rate) - 실제 청구 가능 시간 비율
  utilization_rate DECIMAL(3,2) DEFAULT 0.70, -- 70%
  
  -- 고정비
  monthly_fixed_costs DECIMAL(12,2) DEFAULT 0,
  
  -- 세금 설정
  tax_rate DECIMAL(3,2) DEFAULT 0.033, -- 3.3% 사업소득세
  include_vat BOOLEAN DEFAULT true, -- VAT 포함 여부
  
  -- 기타
  vacation_days INTEGER DEFAULT 10,
  target_net_income DECIMAL(12,2) DEFAULT 50000000, -- 목표 실수령액
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Estimates Table
-- 생성된 견적서 정보 저장
CREATE TABLE estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- 견적서 기본 정보
  title VARCHAR(255) NOT NULL,
  client_name VARCHAR(255),
  project_description TEXT,
  
  -- 금액 정보
  total_hours DECIMAL(10,2) DEFAULT 0,
  hourly_rate DECIMAL(12,2) DEFAULT 0,
  subtotal DECIMAL(12,2) DEFAULT 0,
  tax_amount DECIMAL(12,2) DEFAULT 0,
  vat_amount DECIMAL(12,2) DEFAULT 0,
  total_amount DECIMAL(12,2) DEFAULT 0,
  
  -- 할인 및 추가 정보
  discount_label VARCHAR(100), -- 예: "첫 거래 할인"
  discount_amount DECIMAL(12,2) DEFAULT 0,
  final_amount DECIMAL(12,2) DEFAULT 0,
  
  -- 상태
  status VARCHAR(50) DEFAULT 'draft', -- draft, sent, accepted, rejected
  
  -- 공유
  share_token VARCHAR(100) UNIQUE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Estimate Items Table
-- 견적서에 포함된 세부 공수 항목들
CREATE TABLE estimate_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id UUID REFERENCES estimates(id) ON DELETE CASCADE,
  
  -- 항목 정보
  category VARCHAR(100), -- 예: "웹개발", "디자인", "영상"
  item_name VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- 공수 계산
  base_hours DECIMAL(10,2) DEFAULT 0,
  difficulty_multiplier DECIMAL(3,2) DEFAULT 1.0, -- 0.8 ~ 1.5
  risk_buffer DECIMAL(3,2) DEFAULT 1.1, -- 1.1 ~ 1.3
  final_hours DECIMAL(10,2) GENERATED ALWAYS AS (base_hours * difficulty_multiplier * risk_buffer) STORED,
  
  -- 금액
  hourly_rate DECIMAL(12,2) DEFAULT 0,
  item_total DECIMAL(12,2) GENERATED ALWAYS AS (final_hours * hourly_rate) STORED,
  
  -- 순서
  sort_order INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Project Templates Table
-- 카테고리별 기본 공수 템플릿
CREATE TABLE project_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- 템플릿 정보
  category VARCHAR(100) NOT NULL, -- "웹개발", "디자인", "영상", "마케팅" 등
  template_name VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- 기본 항목들 (JSON 배열)
  default_items JSONB,
  /* 예시 구조:
  [
    {
      "name": "메인 페이지 개발",
      "base_hours": 16,
      "difficulty_multiplier": 1.0
    },
    {
      "name": "관리자 페이지",
      "base_hours": 24,
      "difficulty_multiplier": 1.2
    }
  ]
  */
  
  is_public BOOLEAN DEFAULT true,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- null이면 공개 템플릿
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_estimates_user_id ON estimates(user_id);
CREATE INDEX idx_estimates_status ON estimates(status);
CREATE INDEX idx_estimate_items_estimate_id ON estimate_items(estimate_id);
CREATE INDEX idx_project_templates_category ON project_templates(category);

-- Row Level Security (RLS) 활성화
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE estimate_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- user_profiles: 본인만 CRUD 가능
CREATE POLICY "Users can view own profile" ON user_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON user_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- estimates: 본인만 CRUD 가능, share_token으로는 읽기만 가능
CREATE POLICY "Users can view own estimates" ON estimates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own estimates" ON estimates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own estimates" ON estimates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own estimates" ON estimates FOR DELETE USING (auth.uid() = user_id);

-- estimate_items: 본인 견적서의 항목만 CRUD 가능
CREATE POLICY "Users can view own estimate items" ON estimate_items FOR SELECT 
  USING (estimate_id IN (SELECT id FROM estimates WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert own estimate items" ON estimate_items FOR INSERT 
  WITH CHECK (estimate_id IN (SELECT id FROM estimates WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own estimate items" ON estimate_items FOR UPDATE 
  USING (estimate_id IN (SELECT id FROM estimates WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete own estimate items" ON estimate_items FOR DELETE 
  USING (estimate_id IN (SELECT id FROM estimates WHERE user_id = auth.uid()));

-- project_templates: 공개 템플릿은 모두 읽기 가능, 개인 템플릿은 본인만 관리
CREATE POLICY "Anyone can view public templates" ON project_templates FOR SELECT USING (is_public = true OR auth.uid() = user_id);
CREATE POLICY "Users can insert own templates" ON project_templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own templates" ON project_templates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own templates" ON project_templates FOR DELETE USING (auth.uid() = user_id);

-- Updated_at 트리거 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Updated_at 트리거 적용
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_estimates_updated_at BEFORE UPDATE ON estimates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
