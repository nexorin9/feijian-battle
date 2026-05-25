/**
 * 医保飞检规则库种子数据
 * 包含20+条真实感规则，覆盖主要飞检维度
 */

import { Rule, RuleCategory, RuleSeverity, InspectionScenario, Difficulty } from './types';

/** 规则库 */
export const ruleLibrary: Rule[] = [
  // ===== 费用审核类 =====
  {
    id: 'fee-001',
    name: '分解收费检查',
    category: RuleCategory.FEE_AUDIT,
    department: '收费处/信息科',
    severity: RuleSeverity.HIGH,
    description: '检查是否存在将一次诊疗服务分解为多次收费的行为',
    commonViolations: [
      '门诊挂号费分多次收取',
      '同一检查项目分部位收费',
      '护理等级变动后重复收等级护理费',
    ],
    legalBasis: '《医疗机构管理条例》第47条',
    preparationItems: [
      { id: 'fee-001-p1', name: '收费明细清单导出', description: '导出近3个月所有收费明细', required: true, suggestedTime: 10 },
      { id: 'fee-001-p2', name: '收费项目对照表', description: '整理收费项目与国家收费目录对照', required: true, suggestedTime: 15 },
      { id: 'fee-001-p3', name: '重点科室费用抽查', description: '抽查手术室、急诊等重点科室收费记录', required: true, suggestedTime: 20 },
    ],
    violationPenalty: '责令退还违规费用，处以违规金额1-3倍罚款',
  },
  {
    id: 'fee-002',
    name: '重复收费检查',
    category: RuleCategory.FEE_AUDIT,
    department: '收费处/医务科',
    severity: RuleSeverity.HIGH,
    description: '检查是否存在同一诊疗项目重复收费的行为',
    commonViolations: [
      '血常规与血细胞分析同时收取',
      '心电图与动态心电图同时收取',
      'B超常规检查与B超彩超同时收取',
    ],
    legalBasis: '《医疗保障基金使用监督管理条例》第15条',
    preparationItems: [
      { id: 'fee-002-p1', name: '收费项目映射表', description: '梳理所有可能重复的收费项目组合', required: true, suggestedTime: 15 },
      { id: 'fee-002-p2', name: '跨科室收费比对', description: '比对同一患者在不同科室的收费记录', required: true, suggestedTime: 20 },
      { id: 'fee-002-p3', name: '历史收费异常排查', description: '排查近6个月重复收费可疑记录', required: false, suggestedTime: 30 },
    ],
    violationPenalty: '责令改正，退还违规费用',
  },
  {
    id: 'fee-003',
    name: '超标准收费检查',
    category: RuleCategory.FEE_AUDIT,
    department: '收费处/医保办',
    severity: RuleSeverity.MEDIUM,
    description: '检查是否存在超过政府定价标准收费的行为',
    commonViolations: [
      '手术费超出当地最高限价',
      '特殊材料加价超过规定比例',
      '急诊挂号费超标准收取',
    ],
    legalBasis: '《全国医疗服务价格项目规范》',
    preparationItems: [
      { id: 'fee-003-p1', name: '收费标准文件汇编', description: '整理当地医疗服务价格政策文件', required: true, suggestedTime: 10 },
      { id: 'fee-003-p2', name: '材料加价率核算', description: '核查医用耗材加价是否符合规定', required: true, suggestedTime: 15 },
      { id: 'fee-003-p3', name: '重点收费项目审核', description: '审核手术、麻醉等高费用项目', required: true, suggestedTime: 20 },
    ],
    violationPenalty: '责令退还违规费用',
  },
  {
    id: 'fee-004',
    name: '虚增医疗服务量',
    category: RuleCategory.FEE_AUDIT,
    department: '医务科/病案室',
    severity: RuleSeverity.CRITICAL,
    description: '检查是否存在虚报医疗服务工作量的行为',
    commonViolations: [
      '无相应诊疗记录收取费用',
      '收费数量超过实际执行数量',
      '死亡患者仍有收费记录',
    ],
    legalBasis: '《医疗保障基金使用监督管理条例》第40条',
    preparationItems: [
      { id: 'fee-004-p1', name: '诊疗记录与收费比对', description: '抽查诊疗记录与收费明细一致性', required: true, suggestedTime: 30 },
      { id: 'fee-004-p2', name: '患者身份核查', description: '核查患者身份与就诊记录真实性', required: true, suggestedTime: 20 },
      { id: 'fee-004-p3', name: '出入院数据校验', description: '校验出入院日期与收费时段的匹配', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '处以违规金额2-5倍罚款，情节严重吊销执照',
  },

  // ===== 药品管理类 =====
  {
    id: 'drug-001',
    name: '药品进销存管理',
    category: RuleCategory.DRUG,
    department: '药剂科',
    severity: RuleSeverity.HIGH,
    description: '检查药品采购、库存、销售管理是否规范',
    commonViolations: [
      '药品库存与实物不符',
      '采购渠道不合规',
      '近效期药品未及时处理',
    ],
    legalBasis: '《药品管理法》第126条',
    preparationItems: [
      { id: 'drug-001-p1', name: '药品库存报表导出', description: '导出近6个月药品库存明细', required: true, suggestedTime: 10 },
      { id: 'drug-001-p2', name: '采购凭证核查', description: '核查所有采购发票和供货单位资质', required: true, suggestedTime: 20 },
      { id: 'drug-001-p3', name: '近效期药品处理记录', description: '核查近效期药品处理台账', required: true, suggestedTime: 15 },
      { id: 'drug-001-p4', name: '特殊药品管理检查', description: '核查毒麻精放药品双人双锁管理', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '责令改正，处以1-10万元罚款',
  },
  {
    id: 'drug-002',
    name: '处方规范性检查',
    category: RuleCategory.DRUG,
    department: '医务科/药剂科',
    severity: RuleSeverity.MEDIUM,
    description: '检查处方开具是否规范合理',
    commonViolations: [
      '处方超量开具',
      '处方无诊断或诊断与用药不符',
      '处方医师签名不规范',
    ],
    legalBasis: '《处方管理办法》',
    preparationItems: [
      { id: 'drug-002-p1', name: '处方抽样审核', description: '随机抽取100张处方进行规范性审核', required: true, suggestedTime: 30 },
      { id: 'drug-002-p2', name: '处方前置审核系统检查', description: '核查处方审核系统运行记录', required: false, suggestedTime: 15 },
      { id: 'drug-002-p3', name: '超量处方排查', description: '排查超过规定剂量的处方', required: true, suggestedTime: 20 },
    ],
    violationPenalty: '责令改正，给予警告',
  },
  {
    id: 'drug-003',
    name: '国家医保药品目录执行',
    category: RuleCategory.DRUG,
    department: '医保办/药剂科',
    severity: RuleSeverity.CRITICAL,
    description: '检查是否严格按医保药品目录用药',
    commonViolations: [
      '超医保目录用药未履行告知',
      '药品适应症与病情不符',
      '优先使用高价仿制药',
    ],
    legalBasis: '《国家基本医疗保险、工伤保险和生育保险药品目录》',
    preparationItems: [
      { id: 'drug-003-p1', name: '药品目录对照明细', description: '核对医院药品库与医保目录对应关系', required: true, suggestedTime: 20 },
      { id: 'drug-003-p2', name: '适应症核查', description: '抽查药品使用与适应症匹配情况', required: true, suggestedTime: 25 },
      { id: 'drug-003-p3', name: '同类药品替代情况', description: '核查是否存在高价药过度使用', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '追回违规费用，处以1-3倍罚款',
  },

  // ===== 诊疗项目类 =====
  {
    id: 'diag-001',
    name: '检验项目合理性',
    category: RuleCategory.DIAGNOSTIC,
    department: '检验科/医务科',
    severity: RuleSeverity.MEDIUM,
    description: '检查检验项目开具是否合理，避免过度检查',
    commonViolations: [
      '套餐式打包检查',
      '无针对性的大包围检查',
      '重复检验',
    ],
    legalBasis: '《医疗机构临床实验室管理办法》',
    preparationItems: [
      { id: 'diag-001-p1', name: '检验申请单抽查', description: '随机抽查100份检验申请单', required: true, suggestedTime: 20 },
      { id: 'diag-001-p2', name: '检验项目阳性率统计', description: '统计各检验项目阳性率是否合理', required: true, suggestedTime: 15 },
      { id: 'diag-001-p3', name: '重复检验记录排查', description: '排查短期内重复检验记录', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '责令改正',
  },
  {
    id: 'diag-002',
    name: '检查结果互认',
    category: RuleCategory.DIAGNOSTIC,
    department: '医务科/放射科',
    severity: RuleSeverity.LOW,
    description: '检查是否落实检查结果互认制度',
    commonViolations: [
      '违反互认规定重复检查',
      '未告知患者互认政策',
      '互认项目未按要求执行',
    ],
    legalBasis: '《医疗机构检查检验结果互认管理办法》',
    preparationItems: [
      { id: 'diag-002-p1', name: '互认项目清单', description: '整理医院应互认的检查项目清单', required: true, suggestedTime: 10 },
      { id: 'diag-002-p2', name: '互认执行记录抽查', description: '抽查互认执行情况', required: true, suggestedTime: 15 },
      { id: 'diag-002-p3', name: '患者告知记录', description: '核查患者知情同意告知情况', required: false, suggestedTime: 10 },
    ],
    violationPenalty: '责令改正',
  },
  {
    id: 'diag-003',
    name: '手术安全核查',
    category: RuleCategory.DIAGNOSTIC,
    department: '手术室/医务科',
    severity: RuleSeverity.CRITICAL,
    description: '检查手术安全核查制度落实情况',
    commonViolations: [
      '手术安全核查表未填写',
      '核查时机不对',
      '签名不完整',
    ],
    legalBasis: '《手术安全核查制度》',
    preparationItems: [
      { id: 'diag-003-p1', name: '手术安全核查表抽查', description: '随机抽查50份手术安全核查表', required: true, suggestedTime: 20 },
      { id: 'diag-003-p2', name: '核查流程培训记录', description: '核查医护人员培训记录', required: true, suggestedTime: 10 },
      { id: 'diag-003-p3', name: '重点手术追踪', description: '对三级手术进行重点核查', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '责令改正，情节严重暂停手术资格',
  },

  // ===== 耗材管理类 =====
  {
    id: 'cons-001',
    name: '高值耗材追溯',
    category: RuleCategory.CONSUMABLE,
    department: '物资科/信息科',
    severity: RuleSeverity.HIGH,
    description: '检查高值耗材是否实现全程可追溯',
    commonViolations: [
      '高值耗材无唯一追溯码',
      '植入性耗材溯源记录缺失',
      '耗材使用与患者不匹配',
    ],
    legalBasis: '《医疗器械监督管理条例》第68条',
    preparationItems: [
      { id: 'cons-001-p1', name: '高值耗材台账', description: '导出近6个月高值耗材使用台账', required: true, suggestedTime: 15 },
      { id: 'cons-001-p2', name: '追溯系统演示', description: '现场演示高值耗材追溯系统', required: true, suggestedTime: 15 },
      { id: 'cons-001-p3', name: '植入性耗材抽查', description: '抽查植入性耗材患者匹配记录', required: true, suggestedTime: 20 },
    ],
    violationPenalty: '责令改正，处以1-5万元罚款',
  },
  {
    id: 'cons-002',
    name: '耗材计费准确性',
    category: RuleCategory.CONSUMABLE,
    department: '收费处/物资科',
    severity: RuleSeverity.MEDIUM,
    description: '检查耗材计费与实际使用是否一致',
    commonViolations: [
      '计费数量超过实际领用',
      '一次性耗材重复计费',
      '耗材规格变更后未调整计费',
    ],
    legalBasis: '《医疗保障基金使用监督管理条例》',
    preparationItems: [
      { id: 'cons-002-p1', name: '耗材领用与计费比对', description: '比对耗材库房领用与计费记录', required: true, suggestedTime: 20 },
      { id: 'cons-002-p2', name: '一次性耗材使用抽查', description: '抽查一次性耗材使用合理性', required: true, suggestedTime: 15 },
      { id: 'cons-002-p3', name: '耗材规格变更记录', description: '核查耗材规格变更后的价格调整', required: true, suggestedTime: 10 },
    ],
    violationPenalty: '责令退还违规费用',
  },

  // ===== 行为规范类 =====
  {
    id: 'cond-001',
    name: '挂床住院检查',
    category: RuleCategory.CONDUCT,
    department: '医务科/医保办',
    severity: RuleSeverity.CRITICAL,
    description: '检查是否存在挂床住院等骗保行为',
    commonViolations: [
      '患者不在床但仍收取床位费',
      '夜间不在床记录',
      '请假外出未办理正式手续',
    ],
    legalBasis: '《医疗保障基金使用监督管理条例》第40条',
    preparationItems: [
      { id: 'cond-001-p1', name: '在院患者清单', description: '导出当日在院患者清单', required: true, suggestedTime: 10 },
      { id: 'cond-001-p2', name: '护理巡视记录', description: '核查护理巡视记录真实性', required: true, suggestedTime: 15 },
      { id: 'cond-001-p3', name: '请假离院记录', description: '核查患者请假离院手续完整性', required: true, suggestedTime: 10 },
      { id: 'cond-001-p4', name: '病历与医嘱比对', description: '比对病程记录与医嘱执行一致性', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '追回违规费用，处以2-5倍罚款，吊销医保定点资格',
  },
  {
    id: 'cond-002',
    name: '冒名就医检查',
    category: RuleCategory.CONDUCT,
    department: '收费处/医务科',
    severity: RuleSeverity.CRITICAL,
    description: '检查是否存在冒用他人医保凭证就医的行为',
    commonViolations: [
      '人证不符却未核验',
      '医保卡出借给他人使用',
      '代开药未登记关系',
    ],
    legalBasis: '《医疗保障基金使用监督管理条例》第41条',
    preparationItems: [
      { id: 'cond-002-p1', name: '人证核验记录', description: '核查挂号/收费环节人证核验记录', required: true, suggestedTime: 15 },
      { id: 'cond-002-p2', name: '代开药登记本', description: '核查代开药登记本完整性', required: true, suggestedTime: 10 },
      { id: 'cond-002-p3', name: '历史可疑记录排查', description: '排查人脸识别异常记录', required: true, suggestedTime: 20 },
    ],
    violationPenalty: '移送司法机关',
  },
  {
    id: 'cond-003',
    name: '病历书写规范性',
    category: RuleCategory.CONDUCT,
    department: '病案室/医务科',
    severity: RuleSeverity.MEDIUM,
    description: '检查病历书写是否及时、完整、规范',
    commonViolations: [
      '病历书写不及时',
      '重要记录缺失',
      '修改不规范',
    ],
    legalBasis: '《病历书写基本规范》',
    preparationItems: [
      { id: 'cond-003-p1', name: '病历时效性抽查', description: '抽查入院记录、手术记录等时效性', required: true, suggestedTime: 20 },
      { id: 'cond-003-p2', name: '病历完整性审核', description: '审核病历必要记录项完整性', required: true, suggestedTime: 15 },
      { id: 'cond-003-p3', name: '病历修改规范检查', description: '核查病历修改是否合规（使用划线更正）', required: true, suggestedTime: 10 },
    ],
    violationPenalty: '责令改正，纳入绩效考核',
  },
  {
    id: 'cond-004',
    name: '知情同意程序',
    category: RuleCategory.CONDUCT,
    department: '医务科',
    severity: RuleSeverity.HIGH,
    description: '检查特殊检查治疗知情同意是否规范',
    commonViolations: [
      '知情同意书签名不全',
      '告知内容不充分',
      '紧急情况未补签',
    ],
    legalBasis: '《医疗事故处理条例》第11条',
    preparationItems: [
      { id: 'cond-004-p1', name: '知情同意书抽查', description: '随机抽查100份知情同意书', required: true, suggestedTime: 20 },
      { id: 'cond-004-p2', name: '特殊检查治疗清单', description: '整理需知情同意的特殊项目清单', required: true, suggestedTime: 10 },
      { id: 'cond-004-p3', name: '紧急情况补签记录', description: '核查紧急情况知情同意补签情况', required: true, suggestedTime: 10 },
    ],
    violationPenalty: '责令改正，给予警告',
  },

  // ===== 医疗质量管理类 =====
  {
    id: 'qual-001',
    name: '临床路径管理',
    category: RuleCategory.DIAGNOSTIC,
    department: '医务科',
    severity: RuleSeverity.LOW,
    description: '检查单病种临床路径执行情况',
    commonViolations: [
      '应入径未入径',
      '路径变异未分析',
      '出径理由不充分',
    ],
    legalBasis: '《临床路径管理指导原则》',
    preparationItems: [
      { id: 'qual-001-p1', name: '临床路径病种清单', description: '整理医院已开展的临床路径病种', required: true, suggestedTime: 10 },
      { id: 'qual-001-p2', name: '入径率统计', description: '统计单病种入径率是否符合要求', required: true, suggestedTime: 15 },
      { id: 'qual-001-p3', name: '路径变异分析报告', description: '核查路径变异原因分析记录', required: true, suggestedTime: 10 },
    ],
    violationPenalty: '纳入绩效考核',
  },
  {
    id: 'qual-002',
    name: '医疗质量核心制度',
    category: RuleCategory.CONDUCT,
    department: '医务科',
    severity: RuleSeverity.HIGH,
    description: '检查18项医疗质量安全核心制度落实情况',
    commonViolations: [
      '部分制度未制定实施细则',
      '培训记录缺失',
      '执行记录不规范',
    ],
    legalBasis: '《医疗质量安全核心制度要点》',
    preparationItems: [
      { id: 'qual-002-p1', name: '核心制度清单', description: '整理18项核心制度清单及落实情况', required: true, suggestedTime: 20 },
      { id: 'qual-002-p2', name: '培训与考核记录', description: '核查医护人员培训和考核记录', required: true, suggestedTime: 15 },
      { id: 'qual-002-p3', name: '重点科室制度检查', description: '检查手术室、ICU等重点科室', required: true, suggestedTime: 20 },
    ],
    violationPenalty: '责令改正，纳入等级评审',
  },

  // ===== 医保管理类 =====
  {
    id: 'ins-001',
    name: 'DRG/DIP分组规范',
    category: RuleCategory.FEE_AUDIT,
    department: '医保办/病案室',
    severity: RuleSeverity.HIGH,
    description: '检查DRG/DIP分组是否符合规范',
    commonViolations: [
      '病案首页数据与实际不符',
      '主要诊断选择错误',
      '手术操作编码漏填',
    ],
    legalBasis: '《DRG/DIP支付方式改革三年行动计划》',
    preparationItems: [
      { id: 'ins-001-p1', name: '病案首页质控', description: '核查病案首页数据质量', required: true, suggestedTime: 20 },
      { id: 'ins-001-p2', name: 'DRG分组培训记录', description: '核查相关人员DRG/DIP培训', required: true, suggestedTime: 10 },
      { id: 'ins-001-p3', name: '分组异常案例分析', description: '分析近期分组异常案例', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '追回违规费用',
  },
  {
    id: 'ins-002',
    name: '医保电子凭证使用',
    category: RuleCategory.CONDUCT,
    department: '收费处/信息科',
    severity: RuleSeverity.LOW,
    description: '检查医保电子凭证应用推进情况',
    commonViolations: [
      '未引导患者使用医保电子凭证',
      '系统不支持电子凭证结算',
      '电子凭证使用率低',
    ],
    legalBasis: '《医疗保障电子凭证推广应用的意见》',
    preparationItems: [
      { id: 'ins-002-p1', name: '系统接口检查', description: '核查医保电子凭证系统对接情况', required: true, suggestedTime: 10 },
      { id: 'ins-002-p2', name: '使用率统计', description: '统计电子凭证使用率', required: true, suggestedTime: 10 },
      { id: 'ins-002-p3', name: '宣传推广记录', description: '核查院内宣传推广措施', required: false, suggestedTime: 5 },
    ],
    violationPenalty: '纳入考核',
  },
  {
    id: 'ins-003',
    name: '门诊统筹管理',
    category: RuleCategory.FEE_AUDIT,
    department: '医保办/门诊部',
    severity: RuleSeverity.MEDIUM,
    description: '检查门诊统筹基金使用是否规范',
    commonViolations: [
      '超范围使用门诊统筹',
      '分解处方套取统筹金',
      '患者身份核验不严',
    ],
    legalBasis: '《职工基本医疗保险门诊共济保障机制》',
    preparationItems: [
      { id: 'ins-003-p1', name: '门诊处方抽查', description: '抽查门诊处方合规性', required: true, suggestedTime: 20 },
      { id: 'ins-003-p2', name: '统筹费用统计', description: '统计门诊统筹基金使用情况', required: true, suggestedTime: 15 },
      { id: 'ins-003-p3', name: '异常就诊记录排查', description: '排查短期内多次就诊可疑记录', required: true, suggestedTime: 15 },
    ],
    violationPenalty: '追回违规费用',
  },

  // ===== 信息管理类 =====
  {
    id: 'info-001',
    name: '医保信息系统安全',
    category: RuleCategory.CONSUMABLE,
    department: '信息科',
    severity: RuleSeverity.HIGH,
    description: '检查医保信息系统安全措施落实情况',
    commonViolations: [
      '账户密码策略不严格',
      '操作日志留存不完整',
      '未实施权限分级管理',
    ],
    legalBasis: '《医疗保障信息平台质量安全要求》',
    preparationItems: [
      { id: 'info-001-p1', name: '账户权限清单', description: '导出系统账户和权限配置', required: true, suggestedTime: 10 },
      { id: 'info-001-p2', name: '操作日志抽查', description: '抽查操作日志留存情况', required: true, suggestedTime: 15 },
      { id: 'info-001-p3', name: '安全策略文档', description: '核查密码策略、访问控制等安全策略', required: true, suggestedTime: 10 },
    ],
    violationPenalty: '责令改正，纳入信息安全考核',
  },
  {
    id: 'info-002',
    name: '数据上传完整性',
    category: RuleCategory.CONSUMABLE,
    department: '信息科/医保办',
    severity: RuleSeverity.MEDIUM,
    description: '检查医保结算数据上传是否完整及时',
    commonViolations: [
      '数据上传延迟超过规定时限',
      '上传数据与本地不一致',
      '部分字段缺失',
    ],
    legalBasis: '《医疗保障信息系统数据交换规范》',
    preparationItems: [
      { id: 'info-002-p1', name: '数据上传日志', description: '核查数据上传日志和异常记录', required: true, suggestedTime: 15 },
      { id: 'info-002-p2', name: '数据完整性抽检', description: '抽查上传数据的字段完整性', required: true, suggestedTime: 15 },
      { id: 'info-002-p3', name: '上传时效性统计', description: '统计数据上传时效性指标', required: true, suggestedTime: 10 },
    ],
    violationPenalty: '纳入医保协议考核',
  },
];

/** 预定义的测试场景 */
export const predefinedScenarios: InspectionScenario[] = [
  {
    id: 'scenario-demo-001',
    name: '费用管理专项检查',
    description: '针对医院费用收取规范性的全面检查，覆盖分解收费、重复收费、超标准收费等',
    difficulty: Difficulty.MEDIUM,
    rules: ruleLibrary.filter(r =>
      r.category === RuleCategory.FEE_AUDIT
    ),
    timeLimit: 30,
    applicableDepartments: ['收费处', '医务科', '医保办'],
    createdAt: new Date(),
  },
  {
    id: 'scenario-demo-002',
    name: '药品器械专项检查',
    description: '针对药品管理和高值耗材追溯的检查',
    difficulty: Difficulty.HARD,
    rules: ruleLibrary.filter(r =>
      r.category === RuleCategory.DRUG || r.category === RuleCategory.CONSUMABLE
    ),
    timeLimit: 25,
    applicableDepartments: ['药剂科', '物资科', '信息科'],
    createdAt: new Date(),
  },
  {
    id: 'scenario-demo-003',
    name: '医疗行为综合检查',
    description: '综合检查医疗行为规范，包括挂床住院、知情同意、病历书写等',
    difficulty: Difficulty.EASY,
    rules: ruleLibrary.filter(r =>
      r.category === RuleCategory.CONDUCT
    ),
    timeLimit: 40,
    applicableDepartments: ['医务科', '病案室'],
    createdAt: new Date(),
  },
  {
    id: 'scenario-demo-004',
    name: '医保结算专项检查',
    description: '针对DRG/DIP结算、电子凭证、数据上传的检查',
    difficulty: Difficulty.MEDIUM,
    rules: ruleLibrary.filter(r =>
      r.id.startsWith('ins-')
    ),
    timeLimit: 30,
    applicableDepartments: ['医保办', '病案室', '信息科'],
    createdAt: new Date(),
  },
];

/** 获取所有规则类别 */
export function getAllCategories(): RuleCategory[] {
  return Object.values(RuleCategory);
}

/** 按类别获取规则 */
export function getRulesByCategory(category: RuleCategory): Rule[] {
  return ruleLibrary.filter(r => r.category === category);
}

/** 按科室获取规则 */
export function getRulesByDepartment(department: string): Rule[] {
  return ruleLibrary.filter(r => r.department.includes(department));
}

/** 获取规则总数 */
export function getRuleCount(): number {
  return ruleLibrary.length;
}

/** 获取规则库摘要 */
export function getRuleLibrarySummary(): { category: string; count: number }[] {
  const summary: { [key: string]: number } = {};
  ruleLibrary.forEach(rule => {
    summary[rule.category] = (summary[rule.category] || 0) + 1;
  });
  return Object.entries(summary).map(([category, count]) => ({ category, count }));
}