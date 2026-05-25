import { useState, useEffect } from 'react';
import type { Rule, RuleCategory, RuleSeverity } from '../types';

// ============ Types ============

interface RuleFormData {
  id: string;
  name: string;
  category: RuleCategory;
  department: string;
  preparationItems: {
    id: string;
    name: string;
    description: string;
    required: boolean;
    suggestedTime: number;
  }[];
  thresholdType: 'count' | 'amount' | 'ratio' | '';
  thresholdValue: string;
  violationPenalty: string;
  severity: RuleSeverity;
  description: string;
  commonViolations: string;
  legalBasis: string;
  version: string;
}

const CATEGORY_LABELS: Record<RuleCategory, string> = {
  fee_audit: '费用审核',
  drug: '药品管理',
  diagnostic: '诊疗项目',
  consumable: '耗材管理',
  conduct: '行为规范',
};

const SEVERITY_LABELS: Record<RuleSeverity, string> = {
  1: '低',
  2: '中',
  3: '高',
  4: '严重',
};

// ============ RuleEditor Component ============

interface RuleEditorProps {
  rule: Rule | null;
  onSave: (rule: Rule) => void;
  onCancel: () => void;
}

function RuleEditor({ rule, onSave, onCancel }: RuleEditorProps) {
  const [formData, setFormData] = useState<RuleFormData>({
    id: rule?.id || '',
    name: rule?.name || '',
    category: rule?.category || 'fee_audit',
    department: rule?.department || '',
    preparationItems: rule?.preparationItems || [],
    thresholdType: rule?.threshold?.type || '',
    thresholdValue: rule?.threshold?.maxValue?.toString() || '',
    violationPenalty: rule?.violationPenalty || '',
    severity: rule?.severity || 2,
    description: rule?.description || '',
    commonViolations: rule?.commonViolations?.join('\n') || '',
    legalBasis: rule?.legalBasis || '',
    version: rule?.version || '1.0.0',
  });

  const [currentPrepItem, setCurrentPrepItem] = useState({
    id: '',
    name: '',
    description: '',
    required: true,
    suggestedTime: 5,
  });

  const handleChange = (field: keyof RuleFormData, value: string | number | RuleCategory | RuleSeverity) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addPrepItem = () => {
    if (!currentPrepItem.name.trim()) return;
    const newItem = {
      ...currentPrepItem,
      id: `pi-${Date.now()}`,
    };
    setFormData((prev) => ({
      ...prev,
      preparationItems: [...prev.preparationItems, newItem],
    }));
    setCurrentPrepItem({ id: '', name: '', description: '', required: true, suggestedTime: 5 });
  };

  const removePrepItem = (itemId: string) => {
    setFormData((prev) => ({
      ...prev,
      preparationItems: prev.preparationItems.filter((item) => item.id !== itemId),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const savedRule: Rule = {
      id: formData.id || `rule-${Date.now()}`,
      name: formData.name,
      category: formData.category,
      department: formData.department,
      preparationItems: formData.preparationItems,
      threshold: formData.thresholdType
        ? {
            type: formData.thresholdType as 'count' | 'amount' | 'ratio',
            maxValue: formData.thresholdValue ? parseFloat(formData.thresholdValue) : undefined,
          }
        : undefined,
      violationPenalty: formData.violationPenalty,
      severity: formData.severity,
      description: formData.description,
      commonViolations: formData.commonViolations.split('\n').filter((v) => v.trim()),
      legalBasis: formData.legalBasis || undefined,
      version: formData.version,
    };
    onSave(savedRule);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      overflow: 'auto',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '700px',
        width: '95%',
        maxHeight: '90vh',
        overflow: 'auto',
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', fontWeight: 700 }}>
          {rule ? '编辑规则' : '新增规则'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>规则名称</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>关联科室</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => handleChange('department', e.target.value)}
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>规则类型</label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value as RuleCategory)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              >
                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>严重程度</label>
              <select
                value={formData.severity}
                onChange={(e) => handleChange('severity', parseInt(e.target.value) as RuleSeverity)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              >
                {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>规则说明</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>阈值类型</label>
              <select
                value={formData.thresholdType}
                onChange={(e) => handleChange('thresholdType', e.target.value)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              >
                <option value="">无</option>
                <option value="count">数量</option>
                <option value="amount">金额</option>
                <option value="ratio">比例</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>阈值</label>
              <input
                type="number"
                value={formData.thresholdValue}
                onChange={(e) => handleChange('thresholdValue', e.target.value)}
                disabled={!formData.thresholdType}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>版本号</label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => handleChange('version', e.target.value)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>违规后果</label>
              <input
                type="text"
                value={formData.violationPenalty}
                onChange={(e) => handleChange('violationPenalty', e.target.value)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>法规依据</label>
              <input
                type="text"
                value={formData.legalBasis}
                onChange={(e) => handleChange('legalBasis', e.target.value)}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>常见违规形式（每行一条）</label>
            <textarea
              value={formData.commonViolations}
              onChange={(e) => handleChange('commonViolations', e.target.value)}
              rows={2}
              placeholder="超适应症用药&#10;用药剂量超标"
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '14px', resize: 'vertical' }}
            />
          </div>

          {/* Preparation Items Section */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>准备项</label>
            {formData.preparationItems.length > 0 && (
              <div style={{ marginBottom: '8px', maxHeight: '150px', overflow: 'auto' }}>
                {formData.preparationItems.map((item) => (
                  <div key={item.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: '#f8f9fa',
                    borderRadius: '6px',
                    marginBottom: '4px',
                    fontSize: '13px',
                  }}>
                    <div>
                      <span style={{ fontWeight: 500 }}>{item.name}</span>
                      {item.required && <span style={{ color: '#ff4d4f', marginLeft: '8px' }}>*</span>}
                      <span style={{ color: '#999', marginLeft: '8px' }}>约{item.suggestedTime}分钟</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePrepItem(item.id)}
                      style={{
                        padding: '4px 8px',
                        background: '#fff',
                        border: '1px solid #ff4d4f',
                        borderRadius: '4px',
                        color: '#ff4d4f',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      删除
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 2fr 1fr 1fr auto', gap: '8px' }}>
              <input
                type="text"
                placeholder="名称"
                value={currentPrepItem.name}
                onChange={(e) => setCurrentPrepItem((p) => ({ ...p, name: e.target.value }))}
                style={{ padding: '8px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                type="text"
                placeholder="描述"
                value={currentPrepItem.description}
                onChange={(e) => setCurrentPrepItem((p) => ({ ...p, description: e.target.value }))}
                style={{ padding: '8px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '13px' }}
              />
              <input
                type="number"
                placeholder="建议时间(分钟)"
                value={currentPrepItem.suggestedTime}
                onChange={(e) => setCurrentPrepItem((p) => ({ ...p, suggestedTime: parseInt(e.target.value) || 0 }))}
                style={{ padding: '8px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '13px' }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <input
                  type="checkbox"
                  checked={currentPrepItem.required}
                  onChange={(e) => setCurrentPrepItem((p) => ({ ...p, required: e.target.checked }))}
                />
                必做
              </label>
              <button
                type="button"
                onClick={addPrepItem}
                style={{
                  padding: '8px 16px',
                  background: '#667eea',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                添加
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onCancel}
              style={{
                padding: '10px 20px',
                background: '#fff',
                border: '1px solid #e8e8e8',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              取消
            </button>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============ RuleImporter Component ============

interface RuleImporterProps {
  onImport: (rules: Rule[]) => void;
  onClose: () => void;
}

function RuleImporter({ onImport, onClose }: RuleImporterProps) {
  const [importText, setImportText] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(0);

  const handleImport = () => {
    setError('');
    setSuccess(0);
    try {
      const parsed = JSON.parse(importText);
      const rules = Array.isArray(parsed) ? parsed : [parsed];
      onImport(rules);
      setSuccess(rules.length);
      setTimeout(onClose, 1500);
    } catch (e) {
      setError('JSON 格式错误，请检查输入');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '600px',
        width: '95%',
        maxHeight: '80vh',
        overflow: 'auto',
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', fontWeight: 700 }}>批量导入规则</h2>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>粘贴 JSON 格式规则数据</label>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={10}
            placeholder='[{"id": "rule-001", "name": "规则名称", ...}]'
            style={{ width: '100%', padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: '6px', fontSize: '13px', resize: 'vertical', fontFamily: 'monospace' }}
          />
        </div>

        {error && (
          <div style={{ padding: '10px', background: '#fff2f0', border: '1px solid #ff4d4f', borderRadius: '6px', color: '#ff4d4f', fontSize: '13px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {success > 0 && (
          <div style={{ padding: '10px', background: '#f6ffed', border: '1px solid #52c41a', borderRadius: '6px', color: '#52c41a', fontSize: '13px', marginBottom: '16px' }}>
            成功导入 {success} 条规则
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              background: '#fff',
              border: '1px solid #e8e8e8',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            取消
          </button>
          <button
            onClick={handleImport}
            style={{
              padding: '10px 20px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ RuleList Component ============

interface RuleListProps {
  rules: Rule[];
  onEdit: (rule: Rule) => void;
  onDelete: (ruleId: string) => void;
}

function RuleList({ rules, onEdit, onDelete }: RuleListProps) {
  return (
    <div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>规则名称</th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>类型</th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>科室</th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>严重程度</th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>版本</th>
            <th style={{ padding: '12px', textAlign: 'center', fontSize: '13px', fontWeight: 600, borderBottom: '1px solid #e8e8e8' }}>操作</th>
          </tr>
        </thead>
        <tbody>
          {rules.map((rule) => (
            <tr key={rule.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={{ padding: '12px', fontSize: '14px' }}>
                <div style={{ fontWeight: 500 }}>{rule.name}</div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: '2px' }}>{rule.description?.slice(0, 50)}{rule.description?.length > 50 ? '...' : ''}</div>
              </td>
              <td style={{ padding: '12px', fontSize: '13px' }}>
                <span style={{
                  padding: '2px 8px',
                  background: '#e6f7ff',
                  color: '#1890ff',
                  borderRadius: '4px',
                }}>
                  {CATEGORY_LABELS[rule.category as RuleCategory]}
                </span>
              </td>
              <td style={{ padding: '12px', fontSize: '13px' }}>{rule.department}</td>
              <td style={{ padding: '12px', fontSize: '13px' }}>
                <span style={{
                  padding: '2px 8px',
                  background: rule.severity >= 3 ? '#fff2f0' : '#f6ffed',
                  color: rule.severity >= 3 ? '#ff4d4f' : '#52c41a',
                  borderRadius: '4px',
                }}>
                  {SEVERITY_LABELS[rule.severity as RuleSeverity]}
                </span>
              </td>
              <td style={{ padding: '12px', fontSize: '13px', color: '#999' }}>v{(rule as any).version || '1.0.0'}</td>
              <td style={{ padding: '12px', textAlign: 'center' }}>
                <button
                  onClick={() => onEdit(rule)}
                  style={{
                    padding: '6px 12px',
                    background: '#fff',
                    border: '1px solid #667eea',
                    borderRadius: '4px',
                    color: '#667eea',
                    cursor: 'pointer',
                    fontSize: '12px',
                    marginRight: '8px',
                  }}
                >
                  编辑
                </button>
                <button
                  onClick={() => onDelete(rule.id)}
                  style={{
                    padding: '6px 12px',
                    background: '#fff',
                    border: '1px solid #ff4d4f',
                    borderRadius: '4px',
                    color: '#ff4d4f',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                >
                  删除
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rules.length === 0 && (
        <div style={{ padding: '40px', textAlign: 'center', color: '#999', fontSize: '14px' }}>
          暂无规则，请点击上方「新增规则」添加
        </div>
      )}
    </div>
  );
}

// ============ AdminPage Component ============

export function AdminPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [showImporter, setShowImporter] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);

  // Fetch rules from API
  const fetchRules = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/rules');
      if (response.ok) {
        const data = await response.json();
        setRules(data.data || []);
      } else {
        // Fallback to mock data if API not available
        setRules([]);
      }
    } catch {
      setRules([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleSaveRule = async (rule: Rule) => {
    try {
      const response = await fetch('http://localhost:3001/api/rules', {
        method: editingRule ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rule),
      });
      if (response.ok) {
        await fetchRules();
        setShowEditor(false);
        setEditingRule(null);
      }
    } catch {
      // For demo purposes, update local state
      if (editingRule) {
        setRules((prev) => prev.map((r) => (r.id === rule.id ? rule : r)));
      } else {
        setRules((prev) => [...prev, rule]);
      }
      setShowEditor(false);
      setEditingRule(null);
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm('确定要删除这条规则吗？')) return;
    try {
      const response = await fetch(`http://localhost:3001/api/rules/${ruleId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchRules();
      }
    } catch {
      setRules((prev) => prev.filter((r) => r.id !== ruleId));
    }
  };

  const handleImportRules = async (importedRules: Rule[]) => {
    try {
      const response = await fetch('http://localhost:3001/api/rules/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(importedRules),
      });
      if (response.ok) {
        await fetchRules();
        setShowImporter(false);
      }
    } catch {
      setRules((prev) => [...prev, ...importedRules]);
      setShowImporter(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          padding: '20px',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700 }}>规则库管理</h1>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#999' }}>管理医保飞检规则库，支持新增、编辑、删除和批量导入</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setShowImporter(true)}
              style={{
                padding: '10px 20px',
                background: '#fff',
                border: '1px solid #52c41a',
                borderRadius: '6px',
                color: '#52c41a',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              批量导入
            </button>
            <button
              onClick={() => {
                setEditingRule(null);
                setShowEditor(true);
              }}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              + 新增规则
            </button>
          </div>
        </div>

        {/* Rule List */}
        <div style={{
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          overflow: 'hidden',
        }}>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>加载中...</div>
          ) : (
            <RuleList rules={rules} onEdit={(rule) => { setEditingRule(rule); setShowEditor(true); }} onDelete={handleDeleteRule} />
          )}
        </div>
      </div>

      {/* Rule Editor Modal */}
      {showEditor && (
        <RuleEditor
          rule={editingRule}
          onSave={handleSaveRule}
          onCancel={() => { setShowEditor(false); setEditingRule(null); }}
        />
      )}

      {/* Rule Importer Modal */}
      {showImporter && (
        <RuleImporter
          onImport={handleImportRules}
          onClose={() => setShowImporter(false)}
        />
      )}
    </div>
  );
}

export default AdminPage;